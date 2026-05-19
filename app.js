document.addEventListener('DOMContentLoaded', () => {
  /* --- 1. Theme Toggling Logic --- */
  const themeToggleBtn = document.getElementById('theme-toggle');
  const systemSettingDark = window.matchMedia("(prefers-color-scheme: dark)");
  
  function calculateSettingAsThemeString({ localStorageTheme, systemSettingDark }) {
    if (localStorageTheme !== null) {
      return localStorageTheme;
    }
    return systemSettingDark.matches ? "dark" : "light";
  }
  
  const localStorageTheme = localStorage.getItem("theme");
  let currentThemeSetting = calculateSettingAsThemeString({ localStorageTheme, systemSettingDark });
  
  document.documentElement.setAttribute("data-theme", currentThemeSetting);
  updateToggleIcon(currentThemeSetting);
  
  themeToggleBtn.addEventListener('click', () => {
    const newTheme = currentThemeSetting === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", newTheme);
    localStorage.setItem("theme", newTheme);
    currentThemeSetting = newTheme;
    updateToggleIcon(newTheme);
    setMapTiles(); // Swaps tile styles dynamically when clicking the button
  });
  
  function updateToggleIcon(theme) {
    if (theme === "dark") {
      themeToggleBtn.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 7c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zM2 13h2c.55 0 1-.45 1-1s-.45-1-1-1H2c-.55 0-1 .45-1 1s.45 1 1 1zm18 0h2c.55 0 1-.45 1-1s-.45-1-1-1h-2c-.55 0-1 .45-1 1s.45 1 1 1zM11 2v2c0 .55.45 1 1 1s1-.45 1-1V2c0-.55-.45-1-1-1s-1 .45-1 1zm0 18v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-.55-.45-1-1-1s-1 .45-1 1zM5.99 4.58c-.39-.39-1.03-.39-1.41 0s-.39 1.03 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0s.39-1.03 0-1.41L5.99 4.58zm12.37 12.37c-.39-.39-1.03-.39-1.41 0s-.39 1.03 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0s.39-1.03 0-1.41l-1.06-1.06zm1.06-12.37c-.39-.39-1.03-.39-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06c.39-.38.39-1.02 0-1.41zm-12.37 12.37c-.39-.39-1.03-.39-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06c.39-.38.39-1.02 0-1.41z"/>
        </svg>
      `;
      themeToggleBtn.setAttribute("aria-label", "Switch to light theme");
    } else {
      themeToggleBtn.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12.3 22h-.1c-5.5 0-10-4.5-10-10 0-4.8 3.5-8.9 8.2-9.8.6-.1 1.2.4 1.1 1-.1.6-.6 1.1-1.2 1.2-3.4.6-5.9 3.6-5.9 7.1 0 4.1 3.4 7.5 7.5 7.5 3.5 0 6.5-2.5 7.1-5.9.1-.6.6-1.1 1.2-1.2.6-.1 1.1.5 1 1.1-.9 4.7-5 8.2-9.8 8.2z"/>
        </svg>
      `;
      themeToggleBtn.setAttribute("aria-label", "Switch to dark theme");
    }
  }

  /* --- 2. SPA Main Tab Switching Logic --- */
  const tabButtons = document.querySelectorAll('.nav-tab-btn');
  const tabContents = document.querySelectorAll('.tab-content');
  const scrollProgress = document.querySelector('.scroll-progress');
  
  tabButtons.forEach(button => {
    button.addEventListener('click', () => {
      const targetTabId = button.getAttribute('data-tab');
      
      tabButtons.forEach(btn => btn.classList.remove('active'));
      button.classList.add('active');
      
      tabContents.forEach(content => {
        content.classList.remove('active');
        if (content.id === `tab-${targetTabId}`) {
          content.classList.add('active');
        }
      });
      
      // If switching to the "lifetime" tab, initialize the map or recalculate its size
      if (targetTabId === 'lifetime') {
        if (!travelMap) {
          setTimeout(() => {
            initMap();
          }, 150);
        } else {
          setTimeout(() => {
            travelMap.invalidateSize();
          }, 150);
        }
      }
      
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
      
      setTimeout(updateScrollProgress, 100);
    });
  });

  function updateScrollProgress() {
    const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
    if (totalScroll > 0) {
      const percentage = (window.pageYOffset / totalScroll) * 100;
      scrollProgress.style.width = `${percentage}%`;
    } else {
      scrollProgress.style.width = '0%';
    }
  }
  
  window.addEventListener('scroll', updateScrollProgress);

  /* --- 3. Nested Toolkit Tab Switching --- */
  const widgetNavBtns = document.querySelectorAll('.widget-nav-btn');
  const widgetPanels = document.querySelectorAll('.widget-panel');

  widgetNavBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetPanelId = btn.getAttribute('data-target');

      widgetNavBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      widgetPanels.forEach(p => {
        p.classList.remove('active');
        if (p.id === targetPanelId) {
          p.classList.add('active');
        }
      });
    });
  });

  /* --- 4. DNA Codon Translator Logic --- */
  const translatorInput = document.getElementById('translator-input');
  const translatorOutput = document.getElementById('translator-output');
  const charCounter = document.getElementById('char-count');
  const presetGfpBtn = document.getElementById('preset-gfp');
  const presetInsulinBtn = document.getElementById('preset-insulin');
  const clearTranslatorBtn = document.getElementById('clear-translator');

  const CODON_TABLE = {
    'AUG': { aa: 'Met', name: 'Methionine (START)', type: 'start' },
    'UUU': { aa: 'Phe', name: 'Phenylalanine', type: 'standard' },
    'UUC': { aa: 'Phe', name: 'Phenylalanine', type: 'standard' },
    'UUA': { aa: 'Leu', name: 'Leucine', type: 'standard' },
    'UUG': { aa: 'Leu', name: 'Leucine', type: 'standard' },
    'CUU': { aa: 'Leu', name: 'Leucine', type: 'standard' },
    'CUC': { aa: 'Leu', name: 'Leucine', type: 'standard' },
    'CUA': { aa: 'Leu', name: 'Leucine', type: 'standard' },
    'CUG': { aa: 'Leu', name: 'Leucine', type: 'standard' },
    'AUU': { aa: 'Ile', name: 'Isoleucine', type: 'standard' },
    'AUC': { aa: 'Ile', name: 'Isoleucine', type: 'standard' },
    'AUA': { aa: 'Ile', name: 'Isoleucine', type: 'standard' },
    'GUU': { aa: 'Val', name: 'Valine', type: 'standard' },
    'GUC': { aa: 'Val', name: 'Valine', type: 'standard' },
    'GUA': { aa: 'Val', name: 'Valine', type: 'standard' },
    'GUG': { aa: 'Val', name: 'Valine', type: 'standard' },
    'UCU': { aa: 'Ser', name: 'Serine', type: 'standard' },
    'UCC': { aa: 'Ser', name: 'Serine', type: 'standard' },
    'UCA': { aa: 'Ser', name: 'Serine', type: 'standard' },
    'UCG': { aa: 'Ser', name: 'Serine', type: 'standard' },
    'AGU': { aa: 'Ser', name: 'Serine', type: 'standard' },
    'AGC': { aa: 'Ser', name: 'Serine', type: 'standard' },
    'CCU': { aa: 'Pro', name: 'Proline', type: 'standard' },
    'CCC': { aa: 'Pro', name: 'Proline', type: 'standard' },
    'CCA': { aa: 'Pro', name: 'Proline', type: 'standard' },
    'CCG': { aa: 'Pro', name: 'Proline', type: 'standard' },
    'ACU': { aa: 'Thr', name: 'Threonine', type: 'standard' },
    'ACC': { aa: 'Thr', name: 'Threonine', type: 'standard' },
    'ACA': { aa: 'Thr', name: 'Threonine', type: 'standard' },
    'ACG': { aa: 'Thr', name: 'Threonine', type: 'standard' },
    'GCU': { aa: 'Ala', name: 'Alanine', type: 'standard' },
    'GCC': { aa: 'Ala', name: 'Alanine', type: 'standard' },
    'GCA': { aa: 'Ala', name: 'Alanine', type: 'standard' },
    'GCG': { aa: 'Ala', name: 'Alanine', type: 'standard' },
    'UAU': { aa: 'Tyr', name: 'Tyrosine', type: 'standard' },
    'UAC': { aa: 'Tyr', name: 'Tyrosine', type: 'standard' },
    'CAU': { aa: 'His', name: 'Histidine', type: 'standard' },
    'CAC': { aa: 'His', name: 'Histidine', type: 'standard' },
    'CAA': { aa: 'Gln', name: 'Glutamine', type: 'standard' },
    'CAG': { aa: 'Gln', name: 'Glutamine', type: 'standard' },
    'AAU': { aa: 'Asn', name: 'Asparagine', type: 'standard' },
    'AAC': { aa: 'Asn', name: 'Asparagine', type: 'standard' },
    'AAA': { aa: 'Lys', name: 'Lysine', type: 'standard' },
    'AAG': { aa: 'Lys', name: 'Lysine', type: 'standard' },
    'GAU': { aa: 'Asp', name: 'Aspartic Acid', type: 'standard' },
    'GAC': { aa: 'Asp', name: 'Aspartic Acid', type: 'standard' },
    'GAA': { aa: 'Glu', name: 'Glutamic Acid', type: 'standard' },
    'GAG': { aa: 'Glu', name: 'Glutamic Acid', type: 'standard' },
    'UGU': { aa: 'Cys', name: 'Cysteine', type: 'standard' },
    'UGC': { aa: 'Cys', name: 'Cysteine', type: 'standard' },
    'UGG': { aa: 'Trp', name: 'Tryptophan', type: 'standard' },
    'CGU': { aa: 'Arg', name: 'Arginine', type: 'standard' },
    'CGC': { aa: 'Arg', name: 'Arginine', type: 'standard' },
    'CGA': { aa: 'Arg', name: 'Arginine', type: 'standard' },
    'CGG': { aa: 'Arg', name: 'Arginine', type: 'standard' },
    'AGA': { aa: 'Arg', name: 'Arginine', type: 'standard' },
    'AGG': { aa: 'Arg', name: 'Arginine', type: 'standard' },
    'GGU': { aa: 'Gly', name: 'Glycine', type: 'standard' },
    'GGC': { aa: 'Gly', name: 'Glycine', type: 'standard' },
    'GGA': { aa: 'Gly', name: 'Glycine', type: 'standard' },
    'GGG': { aa: 'Gly', name: 'Glycine', type: 'standard' },
    'UAA': { aa: 'STP', name: 'Stop Codon', type: 'stop' },
    'UAG': { aa: 'STP', name: 'Stop Codon', type: 'stop' },
    'UGA': { aa: 'STP', name: 'Stop Codon', type: 'stop' }
  };

  function translateDNA(inputSeq) {
    const cleanSeq = inputSeq.toUpperCase().replace(/[^ATCGU]/g, '');
    const rnaSeq = cleanSeq.replace(/T/g, 'U');
    
    charCounter.textContent = cleanSeq.length;
    
    if (rnaSeq.length === 0) {
      translatorOutput.innerHTML = '<span class="text-muted">Enter a DNA nucleotide sequence above (e.g., ATGGCGTAC) to see the translated protein peptide chain in real-time.</span>';
      return;
    }

    let htmlOutput = '<div class="codon-chain">';
    
    for (let i = 0; i < rnaSeq.length; i += 3) {
      const codon = rnaSeq.substring(i, i + 3);
      
      if (codon.length < 3) {
        htmlOutput += `
          <div class="codon-block">
            <span class="codon-nuc">${codon}</span>
            <span class="codon-aa text-muted">...</span>
          </div>
        `;
      } else {
        const info = CODON_TABLE[codon] || { aa: '???', name: 'Unknown Codon', type: 'standard' };
        
        let typeClass = '';
        if (info.type === 'start') typeClass = ' start';
        if (info.type === 'stop') typeClass = ' stop';
        
        htmlOutput += `
          <div class="codon-block${typeClass}" title="${codon} -> ${info.name}">
            <span class="codon-nuc">${codon}</span>
            <span class="codon-aa">${info.aa}</span>
          </div>
        `;
      }
    }
    
    htmlOutput += '</div>';
    translatorOutput.innerHTML = htmlOutput;
  }

  if (translatorInput) {
    translatorInput.addEventListener('input', (e) => {
      translateDNA(e.target.value);
    });

    presetGfpBtn.addEventListener('click', () => {
      const seq = 'ATGGCTAGCAAAGGAGAAGAACTTTTCACTGGAGTTGTCCCAATTCTTGTTGAATTAGATGGTGATGTTAATGGGCACAAATTTTCTGTCAGTGGA';
      translatorInput.value = seq;
      translateDNA(seq);
    });

    presetInsulinBtn.addEventListener('click', () => {
      const seq = 'ATGGCCCTGTGGATGCGCCTCCTGCCCCTGCTGGCGCTGCTGGCCCTCTGGGGACCTGACCCAGCCGCAGCC';
      translatorInput.value = seq;
      translateDNA(seq);
    });

    clearTranslatorBtn.addEventListener('click', () => {
      translatorInput.value = '';
      translateDNA('');
    });
  }

  /* --- 5. ACMG Variant Pathogenicity Calculator Logic --- */
  const acmgCheckboxes = document.querySelectorAll('.acmg-checkbox');
  const verdictBanner = document.getElementById('acmg-verdict');
  const rulesTriggeredText = document.getElementById('acmg-rules');

  function calculatePathogenicity() {
    let triggeredRules = [];
    
    // Group active rule codes
    acmgCheckboxes.forEach(cb => {
      if (cb.checked) {
        triggeredRules.push(cb.id.toUpperCase());
      }
    });

    // Helper counts
    const has = (rule) => triggeredRules.includes(rule);
    
    const pvs = has('PVS1') ? 1 : 0;
    const ps = (has('PS1') ? 1 : 0) + (has('PS3') ? 1 : 0);
    const pm = (has('PM2') ? 1 : 0);
    const pp = (has('PP3') ? 1 : 0);
    const ba = (has('BA1') ? 1 : 0);
    const bs = (has('BS1') ? 1 : 0);
    const bp = (has('BP4') ? 1 : 0);

    let verdict = "Variant of Uncertain Significance (VUS)";
    let bannerClass = "vus";

    // 1. Conflicting criteria check: Both pathogenic and benign rules triggered
    const hasPathogenic = (pvs > 0 || ps > 0 || pm > 0 || pp > 0);
    const hasBenign = (ba > 0 || bs > 0 || bp > 0);

    if (hasPathogenic && hasBenign) {
      verdict = "VUS (Conflicting Criteria)";
      bannerClass = "vus";
    } else if (hasBenign) {
      // Benign Rules
      if (ba >= 1 || bs >= 2) {
        verdict = "Benign";
        bannerClass = "benign";
      } else if ((bs >= 1 && bp >= 1) || bp >= 2) {
        verdict = "Likely Benign";
        bannerClass = "benign";
      } else if (bp >= 1 || bs >= 1) {
        verdict = "VUS (Supporting Benign)";
        bannerClass = "vus";
      }
    } else if (hasPathogenic) {
      // Pathogenic Rules
      // Rule 1: 1 Very Strong AND (>=1 Strong OR >=2 Moderate OR (1 Mod + 1 Supp) OR >=2 Supp)
      const condPVS = (pvs >= 1 && (ps >= 1 || pm >= 2 || (pm >= 1 && pp >= 1) || pp >= 2));
      // Rule 2: >=2 Strong
      const condPS = (ps >= 2);
      // Rule 3: 1 Strong AND (>=3 Moderate OR (2 Mod + >=2 Supp) OR (1 Mod + >=4 Supp))
      const condPSCombo = (ps >= 1 && (pm >= 3 || (pm >= 2 && pp >= 2) || (pm >= 1 && pp >= 4)));

      if (condPVS || condPS || condPSCombo) {
        verdict = "Pathogenic";
        bannerClass = "pathogenic";
      } 
      // Likely Pathogenic Rules
      else {
        const lp1 = (pvs >= 1 && pm >= 1);
        const lp2 = (ps >= 1 && (pm >= 1 || pp >= 2));
        const lp3 = (pm >= 3);
        const lp4 = (pm >= 2 && pp >= 2);
        const lp5 = (pm >= 1 && pp >= 4);

        if (lp1 || lp2 || lp3 || lp4 || lp5) {
          verdict = "Likely Pathogenic";
          bannerClass = "likely-pathogenic";
        }
      }
    }

    // Update HTML Visual Display
    verdictBanner.textContent = verdict;
    verdictBanner.className = `acmg-verdict-banner ${bannerClass}`;
    
    if (triggeredRules.length > 0) {
      rulesTriggeredText.innerHTML = `Active ACMG Codes: <strong>${triggeredRules.join(', ')}</strong>`;
    } else {
      rulesTriggeredText.textContent = "Select criteria above to trigger scoring.";
    }
  }

  if (acmgCheckboxes.length > 0) {
    acmgCheckboxes.forEach(cb => {
      cb.addEventListener('change', calculatePathogenicity);
    });
    // Run initial calculate
    calculatePathogenicity();
  }

  /* --- 6. Contact Form Submission Handler --- */
  const contactForm = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');
  
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const originalBtnText = submitBtn.textContent;
      
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending...';
      
      setTimeout(() => {
        submitBtn.disabled = false;
        submitBtn.textContent = originalBtnText;
        
        formStatus.textContent = 'Thank you! Your message has been sent successfully. Yu Hui will be in touch soon.';
        formStatus.className = 'form-alert success';
        
        contactForm.reset();
        
        setTimeout(() => {
          formStatus.style.display = 'none';
        }, 5000);
      }, 1200);
    });
  }

  /* --- 7. Interactive Travel Map Logic (Leaflet.js) --- */
  let travelMap = null;
  let activeTileLayer = null;

  // Coordinates and descriptions of places visited with parents
  const travelLocations = [
    { name: "Penang, Malaysia", coords: [5.4164, 100.3300], context: "Childhood Hometown", desc: "My childhood roots, famous for its cultural heritage and world-class street food." },
    { name: "Kuala Lumpur, Malaysia", coords: [3.1390, 101.6869], context: "Family Travels", desc: "Frequent travels to Malaysia's capital city, famous for the Petronas Twin Towers." },
    { name: "Shropshire, UK", coords: [52.7062, -2.7539], context: "A-Levels | Concord College", desc: "Spent two years boarding here in Sixth Form, studying advanced sciences." },
    { name: "London, UK", coords: [51.5074, -0.1278], context: "Academic & Family Trips", desc: "Exploring the historic city, national museums, and capital landmarks." },
    { name: "Sheffield, UK", coords: [53.3811, -1.4701], context: "BSc Biochemistry", desc: "Current university residence and location of my genomics placement." },
    { name: "Manchester, UK", coords: [53.4808, -2.2426], context: "QIAGEN Placement", desc: "The upcoming destination for my companion oncology diagnostics industrial placement." },
    { name: "Beijing, China", coords: [39.9042, 116.4074], context: "Family Travel", desc: "Explored the Great Wall of China and the historic Forbidden City with my parents." },
    { name: "Tokyo, Japan", coords: [35.6762, 139.6503], context: "Family Travel", desc: "Visiting cultural shrines, scenic mountains, and historic temples in Japan." },
    { name: "Seoul, South Korea", coords: [37.5665, 126.9780], context: "Family Travel", desc: "Explored historic palaces, local food markets, and vibrant culture." },
    { name: "Hanoi, Vietnam", coords: [21.0285, 105.8542], context: "Family Travel", desc: "Toured the historic French Quarter and cruised the waters of Halong Bay." },
    { name: "Bangkok, Thailand", coords: [13.7563, 100.5018], context: "Family Travel", desc: "Enjoyed tropical landscapes, local floating markets, and historic temples." },
    { name: "Taipei, Taiwan", coords: [25.0330, 121.5654], context: "Family Travel", desc: "Visited high-altitude tea plantations and local street night markets." },
    { name: "Hong Kong", coords: [22.3193, 114.1694], context: "Family Travel", desc: "Toured coastal ports, harbor cruises, and local hiking routes." },
    { name: "Istanbul, Turkey", coords: [41.0082, 28.9784], context: "Family Travel", desc: "A fascinating trip bridging European and Asian history and architecture." },
    { name: "Manila, Philippines", coords: [14.5995, 120.9842], context: "Family Travel", desc: "Explored coastal towns, rich cultural landmarks, and islands." },
    { name: "Jakarta, Indonesia", coords: [-6.2088, 106.8456], context: "Family Travel", desc: "Exploring neighboring volcanic regions and cultural islands." },
    { name: "Nairobi, Kenya (Africa)", coords: [-1.2921, 36.8219], context: "Family Safari Travel", desc: "Witnessed incredible biodiversity, national parks, and wild animal reserves." },
    { name: "New Zealand", coords: [-40.9006, 174.8860], context: "Family Travel", desc: "Explored glaciers, thermal hot springs, and breathtaking alpine ranges across both islands." }
  ];

  function initMap() {
    const mapContainer = document.getElementById('travel-map');
    if (!mapContainer || travelMap) return;

    // Create the map centered globally
    travelMap = L.map('travel-map', {
      center: [22.0, 50.0],
      zoom: 2,
      minZoom: 2,
      maxZoom: 6,
      scrollWheelZoom: false // prevents page scrolling zoom hijack
    });

    setMapTiles();

    // Custom CSS styled divIcon for clean glowing dots
    const customIcon = L.divIcon({
      className: 'custom-map-pin',
      html: `<div style="width: 10px; height: 10px; background-color: var(--accent); border: 2px solid var(--bg-primary); border-radius: 50%; box-shadow: 0 0 10px var(--accent); transform: translate(-1px, -1px);"></div>`,
      iconSize: [12, 12]
    });

    // Populate markers
    travelLocations.forEach(loc => {
      const marker = L.marker(loc.coords, { icon: customIcon }).addTo(travelMap);
      marker.bindPopup(`
        <div style="font-family: inherit; line-height: 1.4;">
          <h4 style="margin: 0 0 0.25rem 0; font-size: 0.95rem; font-weight: 700; color: var(--accent);">${loc.name}</h4>
          <span style="font-size: 0.75rem; font-weight: 600; color: var(--text-muted); display: block; margin-bottom: 0.35rem;">${loc.context}</span>
          <p style="margin: 0; font-size: 0.82rem; color: var(--text-secondary);">${loc.desc}</p>
        </div>
      `);
    });
  }

  function setMapTiles() {
    if (!travelMap) return;

    // Remove old layer if updating theme
    if (activeTileLayer) {
      travelMap.removeLayer(activeTileLayer);
    }

    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const tileUrl = isDark
      ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
      : 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';

    const attribution = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>';

    activeTileLayer = L.tileLayer(tileUrl, { attribution }).addTo(travelMap);
  }
});
