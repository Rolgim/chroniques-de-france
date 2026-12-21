/* Connexion directe entre deux téléphones proches, sans serveur.
   WebRTC relie les deux appareils sur le même réseau Wi-Fi (ou le partage de connexion de l'un d'eux).
   Les informations de connexion s'échangent par deux QR codes : l'hôte montre le sien,
   l'invité le scanne et montre sa réponse, que l'hôte scanne à son tour.
   Pour tenir dans un petit QR code, seules les parties utiles de la description de session
   sont transmises, puis la description complète est reconstruite de l'autre côté. */
(function () {
  "use strict";

  const PREFIXE = "CHRO1";
  const b64 = (s) => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const deb64 = (s) => decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/"))));

  // Description locale → code compact.
  function compacter(sdp, role) {
    const l = sdp.split(/\r?\n/);
    const val = (pre) => { const x = l.find((y) => y.startsWith(pre)); return x ? x.slice(pre.length).trim() : ""; };
    const fp = val("a=fingerprint:").split(" ");
    const cands = l.filter((x) => x.startsWith("a=candidate:")).map((x) => x.slice(12).split(" ").slice(0, 8).join(" "))
      .filter((c) => / udp /i.test(c));
    const obj = { r: role, u: val("a=ice-ufrag:"), p: val("a=ice-pwd:"), h: fp[0], f: (fp[1] || "").replace(/:/g, ""), c: cands };
    return `${PREFIXE}.${b64(JSON.stringify(obj))}`;
  }

  // Code compact → description de session complète.
  function deplier(code) {
    const brut = String(code).trim();
    if (!brut.startsWith(PREFIXE + ".")) throw new Error("Ce QR code ne vient pas de Chroniques.");
    const o = JSON.parse(deb64(brut.slice(PREFIXE.length + 1)));
    const fp = o.f.match(/../g).join(":").toUpperCase();
    const sdp = [
      "v=0", `o=- ${Date.now()} 2 IN IP4 127.0.0.1`, "s=-", "t=0 0", "a=group:BUNDLE 0", "a=msid-semantic: WMS",
      "m=application 9 UDP/DTLS/SCTP webrtc-datachannel", "c=IN IP4 0.0.0.0",
      ...o.c.map((c) => `a=candidate:${c}`),
      `a=ice-ufrag:${o.u}`, `a=ice-pwd:${o.p}`, "a=ice-options:trickle",
      `a=fingerprint:${o.h} ${fp}`, `a=setup:${o.r === "offre" ? "actpass" : "active"}`,
      "a=mid:0", "a=sctp-port:5000", "a=max-message-size:262144", "",
    ].join("\r\n");
    return { type: o.r === "offre" ? "offer" : "answer", sdp, role: o.r };
  }

  // Attend la fin de la collecte des adresses locales (au plus quelques secondes).
  function collecte(pc, ms = 4000) {
    return new Promise((ok) => {
      if (pc.iceGatheringState === "complete") return ok();
      const fin = () => { clearTimeout(t); pc.removeEventListener("icegatheringstatechange", verif); ok(); };
      const verif = () => { if (pc.iceGatheringState === "complete") fin(); };
      const t = setTimeout(fin, ms);
      pc.addEventListener("icegatheringstatechange", verif);
    });
  }

  // Un lien de jeu : envoyer des messages, être prévenu de leur arrivée et de la déconnexion.
  function lien(pc) {
    const ecoute = new Set();
    const L = {
      pc, canal: null, ouvert: false,
      surMessage: (f) => { ecoute.add(f); return () => ecoute.delete(f); },
      surFermeture: null,
      envoyer(obj) { if (L.canal && L.canal.readyState === "open") L.canal.send(JSON.stringify(obj)); },
      fermer() { try { L.canal && L.canal.close(); } catch (e) { /* déjà fermé */ } try { pc.close(); } catch (e) { /* idem */ } },
    };
    L.brancher = (canal, pret) => {
      L.canal = canal;
      canal.onopen = () => { L.ouvert = true; pret(L); };
      canal.onmessage = (e) => { let m; try { m = JSON.parse(e.data); } catch (x) { return; } ecoute.forEach((f) => f(m)); };
      canal.onclose = () => { if (L.ouvert) { L.ouvert = false; L.surFermeture && L.surFermeture(); } };
    };
    pc.addEventListener("connectionstatechange", () => {
      if (["failed", "closed"].includes(pc.connectionState) && L.ouvert) { L.ouvert = false; L.surFermeture && L.surFermeture(); }
    });
    return L;
  }

  // Hôte : crée l'offre. Renvoie { code, accepter(codeReponse), pret: Promise<lien> }.
  async function heberger() {
    const pc = new RTCPeerConnection({ iceServers: [] });
    const L = lien(pc);
    let resoudre;
    const pret = new Promise((ok) => (resoudre = ok));
    L.brancher(pc.createDataChannel("chroniques", { ordered: true }), resoudre);
    await pc.setLocalDescription(await pc.createOffer());
    await collecte(pc);
    return {
      code: compacter(pc.localDescription.sdp, "offre"),
      async accepter(codeReponse) {
        const d = deplier(codeReponse);
        if (d.role !== "reponse") throw new Error("Scanne le QR code de réponse affiché sur l'autre téléphone.");
        await pc.setRemoteDescription({ type: "answer", sdp: d.sdp });
      },
      pret, lien: L,
    };
  }

  // Invité : lit l'offre et prépare la réponse. Renvoie { code, pret: Promise<lien> }.
  async function rejoindre(codeOffre) {
    const d = deplier(codeOffre);
    if (d.role !== "offre") throw new Error("Scanne le premier QR code, celui de la personne qui a créé la partie.");
    const pc = new RTCPeerConnection({ iceServers: [] });
    const L = lien(pc);
    let resoudre;
    const pret = new Promise((ok) => (resoudre = ok));
    pc.ondatachannel = (e) => L.brancher(e.channel, resoudre);
    await pc.setRemoteDescription({ type: "offer", sdp: d.sdp });
    await pc.setLocalDescription(await pc.createAnswer());
    await collecte(pc);
    return { code: compacter(pc.localDescription.sdp, "reponse"), pret, lien: L };
  }

  /* ---------- QR codes ---------- */
  function qrSvg(texte) {
    const q = window.qrcode(0, "L");
    q.addData(texte, "Byte");
    q.make();
    const n = q.getModuleCount(), m = 4;
    let d = "";
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x + m} ${y + m}h1v1h-1z`;
    return `<svg class="qr" viewBox="0 0 ${n + 2 * m} ${n + 2 * m}" role="img" aria-label="QR code de connexion" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
  }

  let chargementJsqr = null;
  const jsqr = () => window.jsQR ? Promise.resolve(window.jsQR) : (chargementJsqr = chargementJsqr || new Promise((ok, ko) => {
    const s = document.createElement("script");
    s.src = "js/vendor/jsQR.js";
    s.onload = () => ok(window.jsQR);
    s.onerror = () => ko(new Error("Lecteur de QR code indisponible."));
    document.head.appendChild(s);
  }));

  // Ouvre la caméra arrière dans <video> et appelle trouve(texte) dès qu'un QR code de Chroniques est lu.
  async function scanner(video, trouve) {
    const flux = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
    video.srcObject = flux;
    video.setAttribute("playsinline", "");
    video.muted = true;
    await video.play();
    let detecteur = null;
    try {
      if ("BarcodeDetector" in window && (await window.BarcodeDetector.getSupportedFormats()).includes("qr_code")) detecteur = new window.BarcodeDetector({ formats: ["qr_code"] });
    } catch (e) { detecteur = null; }
    const lire = detecteur ? null : await jsqr();
    const toile = document.createElement("canvas");
    const ctx = toile.getContext("2d", { willReadFrequently: true });
    let actif = true;
    const arreter = () => { actif = false; flux.getTracks().forEach((t) => t.stop()); video.srcObject = null; };
    const tour = async () => {
      if (!actif) return;
      if (video.readyState >= 2) {
        let texte = null;
        if (detecteur) {
          try { const r = await detecteur.detect(video); if (r[0]) texte = r[0].rawValue; } catch (e) { /* image suivante */ }
        } else {
          const w = video.videoWidth, h = video.videoHeight, k = Math.min(1, 720 / Math.max(w, h));
          toile.width = Math.round(w * k); toile.height = Math.round(h * k);
          ctx.drawImage(video, 0, 0, toile.width, toile.height);
          const img = ctx.getImageData(0, 0, toile.width, toile.height);
          const r = lire(img.data, img.width, img.height, { inversionAttempts: "dontInvert" });
          if (r) texte = r.data;
        }
        if (texte && texte.startsWith(PREFIXE + ".")) { arreter(); trouve(texte); return; }
      }
      setTimeout(tour, 160);
    };
    tour();
    return arreter;
  }

  window.P2P = { heberger, rejoindre, qrSvg, scanner, deplier, compacter, disponible: () => "RTCPeerConnection" in window };
})();
