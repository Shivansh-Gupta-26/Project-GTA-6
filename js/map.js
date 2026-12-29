/* ==========================================================================
   GRAND THEFT AUTO VI - INTERACTIVE MAP SYSTEM
   Interactive Leonida vector map with POI inspection, danger ratings & audio
   ========================================================================== */

const LEONIDA_LOCATIONS = {
  'vice-city': {
    name: 'Downtown Vice City',
    tag: 'METROPOLITAN CORE',
    desc: 'The neon-drenched epicenter of high finance, designer penthouses, and cutthroat syndicate operations. Skyscrapers reach into the humid tropical night, reflecting the buzzing pulse of modern Vice City.',
    hazard: 'High (Cartels & Gang Activity)',
    police: 'Fast (1 - 2 mins)',
    station: 'Flash FM (102.9)',
    img: 'https://images.unsplash.com/photo-1506929562872-bb421503ef21?w=800&auto=format&fit=crop&q=80'
  },
  'ocean-beach': {
    name: 'Ocean Drive & Beaches',
    tag: 'LEISURE & NIGHTLIFE STRIP',
    desc: 'Pastel Art Deco facades, towering palm trees, and roaring exotic supercars. By day, a sun-baked playground for tourists and influencers; by night, a velvet-rope VIP underworld.',
    hazard: 'Moderate (Street Hustlers & Pickpockets)',
    police: 'Immediate (Bicycle & Cruiser Patrols)',
    station: 'Fever 105 (Funk & Soul)',
    img: 'https://images.unsplash.com/photo-1535498730771-e735b998cd64?w=800&auto=format&fit=crop&q=80'
  },
  'grassrivers': {
    name: 'Grassrivers National Park',
    tag: 'THE EVERGLADES WILDERNESS',
    desc: 'Thousands of square miles of untamed swamplands inhabited by predatory 14-foot alligators, airboat poachers, and clandestine narco-smuggler landing strips hidden in the cypress canopies.',
    hazard: 'Extreme (Apex Wildlife & Smugglers)',
    police: 'Slow (Wildlife Rangers Only)',
    station: 'V-Rock (98.3 Heavy Metal)',
    img: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&auto=format&fit=crop&q=80'
  },
  'port-gellhorn': {
    name: 'Port Gellhorn',
    tag: 'INDUSTRIAL SHIPPING DISTRICT',
    desc: 'The gritty industrial backbone of Leonida. Rusting cargo container yards, oil refineries, underground midnight drag racing rings, and back-alley chop shops.',
    hazard: 'High (Armed Smuggling & Chop Shops)',
    police: 'Moderate (3 - 5 mins)',
    station: 'Nightride Wave (Dark Synth)',
    img: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800&auto=format&fit=crop&q=80'
  },
  'leonida-keys': {
    name: 'The Leonida Keys',
    tag: 'ISLAND ARCHIPELAGO',
    desc: 'A sun-drenched chain of tropical islands connected by the Overseas Highway. Private superyachts, secluded mangrove coves, and ultra-wealthy offshore tax havens.',
    hazard: 'Moderate (Coast Guard & Piracy)',
    police: 'Maritime Patrols (4 mins)',
    station: 'Radio Espantoso (Latin Calypso)',
    img: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&auto=format&fit=crop&q=80'
  },
  'kelly-county': {
    name: 'Kelly County & Backcountry',
    tag: 'MUD & MOTORSPORTS',
    desc: 'Unapologetic Leonida backcountry featuring mud bogging tracks, rural dirt strips, monster trucks, and roadhouse dive bars where outsiders are greeted with skepticism.',
    hazard: 'Elevated (Unregulated Firearms & Brawls)',
    police: 'Minimal (County Sheriff)',
    station: 'Rebel Radio (Outlaw Country)',
    img: 'https://images.unsplash.com/photo-1518457607834-6e8d80c183c5?w=800&auto=format&fit=crop&q=80'
  }
};

class LeonidaMap {
  constructor() {
    this.pins = document.querySelectorAll('.map-pin');
    this.titleEl = document.getElementById('loc-name');
    this.tagEl = document.getElementById('loc-tag');
    this.descEl = document.getElementById('loc-desc');
    this.hazardEl = document.getElementById('loc-hazard');
    this.policeEl = document.getElementById('loc-police');
    this.stationEl = document.getElementById('loc-station');
    this.imgEl = document.getElementById('loc-img');
    this.coordsEl = document.getElementById('map-coords-display');

    this.init();
  }

  init() {
    this.pins.forEach(pin => {
      pin.addEventListener('click', () => {
        const locId = pin.getAttribute('data-location');
        this.selectLocation(locId, pin);
      });

      pin.addEventListener('mouseenter', () => {
        if (window.gtaAudio) window.gtaAudio.playClick();
      });
    });

    // Map container coordinate tracking for HUD immersion
    const viewport = document.querySelector('.map-viewport');
    if (viewport && this.coordsEl) {
      viewport.addEventListener('mousemove', (e) => {
        const rect = viewport.getBoundingClientRect();
        const x = Math.round(((e.clientX - rect.left) / rect.width) * 1000);
        const y = Math.round(((e.clientY - rect.top) / rect.height) * 1000);
        this.coordsEl.textContent = `LAT: 25.${x} N | LON: 80.${y} W`;
      });
    }
  }

  selectLocation(locId, pinElement) {
    const data = LEONIDA_LOCATIONS[locId];
    if (!data) return;

    if (window.gtaAudio) window.gtaAudio.playClick();

    // Update pin active state
    this.pins.forEach(p => p.classList.remove('active'));
    if (pinElement) pinElement.classList.add('active');

    // Update sidebar info with animation
    if (this.titleEl) this.titleEl.textContent = data.name;
    if (this.tagEl) this.tagEl.textContent = data.tag;
    if (this.descEl) this.descEl.textContent = data.desc;
    if (this.hazardEl) this.hazardEl.textContent = data.hazard;
    if (this.policeEl) this.policeEl.textContent = data.police;
    if (this.stationEl) this.stationEl.textContent = data.station;
    if (this.imgEl) {
      this.imgEl.style.opacity = '0.3';
      this.imgEl.src = data.img;
      this.imgEl.onload = () => {
        this.imgEl.style.opacity = '1';
      };
    }
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.leonidaMap = new LeonidaMap();
});
