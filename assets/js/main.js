(() => {
  "use strict";

  const STORAGE_KEY = "ariya_portfolio_certs_v2";

  const defaultCertificates = [
    {
      id: "cert-pendikar",
      title: "Sertifikat Pendikar (Pendidikan Karakter)",
      issuer: "Prodi Manajemen Informatika • Politeknik Negeri Sambas",
      image: "assets/certificates/cert-pendikar.svg",
      isDefault: true,
    },
    {
      id: "cert-netsuc",
      title: "Keanggotaan Aktif UKM NETSUC",
      issuer: "Networking Study Club • Politeknik Negeri Sambas",
      image: "assets/certificates/cert-netsuc.svg",
      isDefault: true,
    },
    {
      id: "cert-linux",
      title: "Linux Network & Server Administration",
      issuer: "Ubuntu Server & Debian 13 • Infrastructure Competency",
      image: "assets/certificates/cert-praktikum-linux.svg",
      isDefault: true,
    },
  ];

  const projectDetails = {
    "dns-web": {
      tag: "INFRASTRUKTUR JARINGAN",
      title: "DNS & Web Server Architecture (BIND9 & Apache2)",
      desc: "Merancang dan mengimplementasikan layanan DNS otoritatif serta web server multi-domain pada Ubuntu Server dengan konfigurasi VirtualHost dan pengamanan firewall UFW.",
      points: [
        "Konfigurasi forward dan reverse DNS lookup zone menggunakan BIND9.",
        "Pengelolaan VirtualHost Apache2 terpisah untuk domain utama dan portal subdomain.",
        "Hardening port layanan (53, 80, 443, 22) dengan aturan firewall UFW.",
      ],
      stack: ["Ubuntu Server", "BIND9", "Apache2", "VirtualHost", "UFW Firewall"],
    },
    "mail-ssh": {
      tag: "EMAIL & REMOTE ACCESS",
      title: "Mail Server & Hardened Remote Access",
      desc: "Implementasi layanan email lokal lengkap (SMTP & IMAP) beserta antarmuka Webmail serta administrasi jarak jauh yang aman.",
      points: [
        "Konfigurasi Postfix (SMTP) dan Dovecot (IMAP/POP3) dengan penyimpanan Maildir.",
        "Integrasi akses Webmail serta verifikasi resolusi MX record.",
        "Pengamanan akses remote via OpenSSH dan analisis protokol Telnet vs SSH.",
      ],
      stack: ["Postfix", "Dovecot", "Webmail", "OpenSSH", "Telnet"],
    },
    "linux-auto": {
      tag: "OTOMASI SISTEM LINUX",
      title: "Linux Automation & Database Concurrency",
      desc: "Membangun skrip otomasi pemantauan server, penjadwalan tugas otomatis, serta pengujian konkurensi transaksi database pada Debian 13 dan Ubuntu.",
      points: [
        "Penulisan skrip Bash defensif menggunakan set -euo pipefail.",
        "Penjadwalan backup otomatis dan health-check melalui Cron dan Systemd Timer.",
        "Simulasi serta pengujian manajemen konkurensi pada database MariaDB.",
      ],
      stack: ["Bash", "Cron", "Systemd Timer", "MariaDB", "Debian 13"],
    },
    sipmas: {
      tag: "FULL-STACK WEB",
      title: "SIPMAS — Sistem Informasi Pelayanan",
      desc: "Aplikasi web sistem informasi pelayanan untuk mendigitalisasi alur permohonan, pemantauan status, dan pengelolaan arsip secara terstruktur.",
      points: [
        "Perancangan skema relasional database MySQL yang terstruktur.",
        "Pembuatan dashboard responsif berbasis peran pengguna.",
        "Implementasi arsitektur MVC menggunakan PHP dan Laravel.",
      ],
      stack: ["HTML", "CSS", "JavaScript", "PHP", "Laravel", "MySQL"],
    },
    sibermas: {
      tag: "OTOMASI & PORTAL",
      title: "SIBERMAS — Portal Magang & BKK",
      desc: "Sistem portal pengelolaan program magang dan Bursa Kerja Khusus (BKK) berbasis otomasi Excel VBA untuk mempercepat rekapitulasi dan validasi data.",
      points: [
        "Otomasi validasi data multi-sheet dan laporan status via Excel VBA.",
        "Mengurangi kesalahan input manual melalui formulir macro terstruktur.",
        "Pelacakan riwayat penempatan kerja dan magang secara rapi.",
      ],
      stack: ["Excel VBA", "Automation", "Data Management"],
    },
    chatbot: {
      tag: "PYTHON WEB API",
      title: "Chatbot Web Interaktif",
      desc: "Asisten virtual berbasis web yang dibangun menggunakan backend Python Flask REST API dan antarmuka chat responsif.",
      points: [
        "Pembangunan endpoint RESTful JSON menggunakan Python Flask.",
        "Antarmuka percakapan web yang responsif dan interaktif.",
        "Struktur routing modular sehingga mudah dikembangkan dan di-deploy.",
      ],
      stack: ["Python", "Flask", "HTML", "CSS", "JavaScript"],
    },
  };

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* ==================== SCROLL REVEAL ANIMATION ==================== */
  function initScrollReveal() {
    const targets = document.querySelectorAll(".reveal-on-scroll");
    if (targets.length === 0) return;

    if (!("IntersectionObserver" in window)) {
      targets.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );

    targets.forEach((el, index) => {
      el.style.transitionDelay = `${Math.min(index * 70, 350)}ms`;
      observer.observe(el);
    });
  }

  /* ==================== HALL OF FAME FILTER & MODAL ==================== */
  const hofFilterBtns = document.querySelectorAll(".hof-filter-btn");
  const hofGithubSection = document.getElementById("hof-github-section");
  const projectModal = document.getElementById("project-modal");
  const closeProjectModalBtn = document.getElementById("close-project-modal");
  const hofCards = document.querySelectorAll(".hof-card[data-project]");

  if (hofFilterBtns.length > 0) {
    hofFilterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.dataset.hofFilter;
        hofFilterBtns.forEach((b) => b.classList.toggle("active", b === btn));

        hofCards.forEach((card) => {
          const match = filter === "all" || card.dataset.category === filter;
          card.classList.toggle("is-hidden", !match);
          if (match) card.classList.add("is-visible");
        });

        if (hofGithubSection) {
          const showGithub = filter === "all" || filter === "web";
          hofGithubSection.classList.toggle("is-hidden", !showGithub);
          if (showGithub) {
            hofGithubSection.querySelectorAll(".reveal-on-scroll").forEach((el) => {
              el.classList.add("is-visible");
            });
          }
        }
      });
    });
  }

  if (projectModal && hofCards.length > 0) {
    hofCards.forEach((card) => {
      card.addEventListener("click", (e) => {
        e.preventDefault();
        const data = projectDetails[card.dataset.project];
        if (!data) return;

        document.getElementById("project-modal-tag").textContent = data.tag;
        document.getElementById("project-modal-title").textContent = data.title;
        document.getElementById("project-modal-desc").textContent = data.desc;
        document.getElementById("project-modal-points").innerHTML = data.points
          .map((pt) => `<li>${escapeHtml(pt)}</li>`)
          .join("");
        document.getElementById("project-modal-stack").innerHTML = data.stack
          .map((s) => `<span class="skill-tag">${escapeHtml(s)}</span>`)
          .join("");

        projectModal.classList.add("open");
      });
    });

    if (closeProjectModalBtn) {
      closeProjectModalBtn.addEventListener("click", () => {
        projectModal.classList.remove("open");
      });
    }

    projectModal.addEventListener("click", (e) => {
      if (e.target === projectModal) {
        projectModal.classList.remove("open");
      }
    });
  }

  /* ==================== CERTIFICATES GALLERY & LIGHTBOX ==================== */
  const certGrid = document.getElementById("cert-grid");
  const certLightbox = document.getElementById("cert-lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxTitle = document.getElementById("lightbox-title");
  const lightboxIssuer = document.getElementById("lightbox-issuer");
  const closeLightboxBtn = document.getElementById("close-lightbox-btn");
  const replaceCertInput = document.getElementById("replace-cert-input");
  const deleteCertBtn = document.getElementById("delete-cert-btn");

  const uploadModal = document.getElementById("upload-modal");
  const openUploadModalBtn = document.getElementById("open-upload-modal-btn");
  const closeUploadModalBtn = document.getElementById("close-upload-modal");
  const uploadCertForm = document.getElementById("upload-cert-form");
  const resetCertsBtn = document.getElementById("reset-certs-btn");

  let activeCertId = null;

  function loadCertificates() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [...defaultCertificates];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : [...defaultCertificates];
    } catch {
      return [...defaultCertificates];
    }
  }

  function saveCertificates(certs) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(certs));
      return true;
    } catch {
      alert("File terlalu besar untuk penyimpanan browser. Gunakan gambar di bawah 2MB.");
      return false;
    }
  }

  function openLightbox(certId) {
    const certs = loadCertificates();
    const cert = certs.find((c) => c.id === certId);
    if (!cert || !certLightbox) return;

    activeCertId = cert.id;
    lightboxImg.src = cert.image;
    lightboxImg.alt = cert.title;
    lightboxTitle.textContent = cert.title;
    lightboxIssuer.textContent = cert.issuer;
    if (deleteCertBtn) {
      deleteCertBtn.hidden = Boolean(cert.isDefault);
    }
    certLightbox.classList.add("open");
  }

  function renderCertificates() {
    if (!certGrid) return;
    const certs = loadCertificates();
    certGrid.innerHTML = "";

    certs.forEach((cert, idx) => {
      const card = document.createElement("div");
      card.className = "cert-card animate-in";
      card.style.animationDelay = `${Math.min(idx * 90, 360)}ms`;
      card.innerHTML = `
        <img src="${escapeHtml(cert.image)}" alt="${escapeHtml(cert.title)}" />
        <h3>${escapeHtml(cert.title)}</h3>
        <span>Klik untuk melihat sertifikat</span>
      `;
      card.addEventListener("click", () => openLightbox(cert.id));
      certGrid.appendChild(card);
    });
  }

  if (certGrid) {
    renderCertificates();
  }

  if (closeLightboxBtn && certLightbox) {
    closeLightboxBtn.addEventListener("click", () => certLightbox.classList.remove("open"));
    certLightbox.addEventListener("click", (e) => {
      if (e.target === certLightbox) {
        certLightbox.classList.remove("open");
      }
    });
  }

  if (replaceCertInput) {
    replaceCertInput.addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file || !activeCertId) return;

      const reader = new FileReader();
      reader.onload = () => {
        const certs = loadCertificates();
        const idx = certs.findIndex((c) => c.id === activeCertId);
        if (idx === -1) return;
        certs[idx].image = String(reader.result);
        if (saveCertificates(certs)) {
          renderCertificates();
          openLightbox(activeCertId);
        }
      };
      reader.readAsDataURL(file);
      e.target.value = "";
    });
  }

  if (deleteCertBtn) {
    deleteCertBtn.addEventListener("click", () => {
      if (!activeCertId) return;
      const certs = loadCertificates().filter((c) => c.id !== activeCertId);
      if (saveCertificates(certs)) {
        renderCertificates();
        certLightbox.classList.remove("open");
      }
    });
  }

  if (openUploadModalBtn && uploadModal) {
    openUploadModalBtn.addEventListener("click", () => uploadModal.classList.add("open"));
  }

  if (closeUploadModalBtn && uploadModal) {
    closeUploadModalBtn.addEventListener("click", () => uploadModal.classList.remove("open"));
    uploadModal.addEventListener("click", (e) => {
      if (e.target === uploadModal) {
        uploadModal.classList.remove("open");
      }
    });
  }

  if (uploadCertForm && uploadModal) {
    uploadCertForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const title = document.getElementById("cert-title-input").value.trim();
      const issuer = document.getElementById("cert-issuer-input").value.trim();
      const fileInput = document.getElementById("cert-file-input");
      const file = fileInput && fileInput.files ? fileInput.files[0] : null;
      if (!title || !issuer || !file) return;

      const reader = new FileReader();
      reader.onload = () => {
        const certs = loadCertificates();
        certs.push({
          id: `cert-${Date.now()}`,
          title,
          issuer,
          image: String(reader.result),
          isDefault: false,
        });
        if (saveCertificates(certs)) {
          renderCertificates();
          uploadCertForm.reset();
          uploadModal.classList.remove("open");
        }
      };
      reader.readAsDataURL(file);
    });
  }

  if (resetCertsBtn) {
    resetCertsBtn.addEventListener("click", () => {
      localStorage.removeItem(STORAGE_KEY);
      renderCertificates();
      if (uploadModal) uploadModal.classList.remove("open");
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      document.querySelectorAll(".modal.open").forEach((m) => m.classList.remove("open"));
    }
  });

  initScrollReveal();
})();
