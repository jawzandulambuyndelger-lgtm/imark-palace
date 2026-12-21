import * as THREE from 'three';

/**
 * Generates high-resolution procedural canvas textures directly matching the supplied
 * IMARK Palace exterior & aerial renders:
 * - Crisp white upper architectural panels transitioning in pixelated lime-green and
 *   deep-green ceramic/panel blocks down to the lower residential floors
 * - Dark-framed architectural windows cleanly aligned per floor
 * - Glazed vertical balcony bay curtain wall texture
 * - Clean dark-charcoal ground-floor commercial facade
 */
export interface ImarkFacadeTextureSet {
  /** Main building facade with windows (used on windowed elevations) */
  windowedFacade: THREE.CanvasTexture;
  /** Blank side elevation with the pixelated green-to-white panel grid (matching aerial render right wall) */
  solidPixelFacade: THREE.CanvasTexture;
  /** Projecting glazed vertical balcony tower curtain wall */
  balconyGlass: THREE.CanvasTexture;
  /** Ground commercial dark plinth facade */
  commercialBase: THREE.CanvasTexture;
  dispose: () => void;
}

// Deterministic pseudo-random helper so pixel facade pattern never flickers across renders
function seededNoise(col: number, row: number, seed: number): number {
  const n = Math.sin(col * 127.1 + row * 311.7 + seed * 74.7) * 43758.5453;
  return n - Math.floor(n);
}

/**
 * Computes the exact IMARK Palace green-lime-white pixelated panel color
 * for normalized height `t` (0 = bottom of residential / floor 2, 1 = roof parapet).
 */
function getPixelPanelColor(col: number, row: number, totalRows: number, seed: number): string {
  const t = row / totalRows; // 0 at bottom, 1 at top
  const jitter = (seededNoise(col, row, seed) - 0.5) * 0.16;
  const v = t + jitter;

  if (v < 0.14) {
    return seededNoise(col, row, seed + 1) > 0.35 ? '#267A37' : '#2E8B3E';
  }
  if (v < 0.26) {
    const r = seededNoise(col, row, seed + 2);
    if (r < 0.38) return '#2F8A3F';
    if (r < 0.78) return '#7CB736';
    return '#9BC73D';
  }
  if (v < 0.40) {
    const r = seededNoise(col, row, seed + 3);
    if (r < 0.30) return '#8CC03A';
    if (r < 0.72) return '#B7D65B';
    return '#D5E599';
  }
  if (v < 0.56) {
    const r = seededNoise(col, row, seed + 4);
    if (r < 0.24) return '#CDE18E';
    if (r < 0.58) return '#E2E6DC';
    return '#F1F3F2';
  }
  // Upper white/light-grey architectural panel grid
  const r = seededNoise(col, row, seed + 5);
  if (r < 0.16) return '#DFE3E0';
  if (r < 0.42) return '#ECEFEE';
  return '#F6F8F7';
}

function buildFacadeCanvas(withWindows: boolean, seed: number): THREE.CanvasTexture {
  const width = 1024;
  const height = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const cols = 16;
    const rows = 24; // 10 residential floors × ~2.4 panel rows per floor
    const cellW = width / cols;
    const cellH = height / rows;

    // Paint pixelated cladding panels from bottom (row 0) to top (row rows-1)
    for (let row = 0; row < rows; row++) {
      const y = height - (row + 1) * cellH;
      for (let col = 0; col < cols; col++) {
        const x = col * cellW;
        ctx.fillStyle = getPixelPanelColor(col, row, rows, seed);
        ctx.fillRect(x, y, cellW + 0.5, cellH + 0.5);

        // Crisp subtle architectural panel seam lines
        ctx.strokeStyle = 'rgba(30, 42, 38, 0.14)';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(x + 0.5, y + 0.5, cellW - 1, cellH - 1);
      }
    }

    if (withWindows) {
      // 10 residential stories neatly distributed across the texture height
      const floors = 10;
      const floorH = height / floors;
      const windowCols = [1, 3, 5, 8, 10, 12, 14];

      for (let f = 0; f < floors; f++) {
        const floorBottomY = height - f * floorH;
        const winH = floorH * 0.56;
        const winY = floorBottomY - floorH * 0.78;

        for (const wc of windowCols) {
          const wx = wc * cellW + cellW * 0.12;
          const ww = cellW * 1.38;

          // Deep recessed shadow surround
          ctx.fillStyle = '#202625';
          ctx.fillRect(wx - 2, winY - 2, ww + 4, winH + 4);

          // Architectural reflective sky-tinted glass
          const grad = ctx.createLinearGradient(wx, winY, wx + ww, winY + winH);
          grad.addColorStop(0, '#445862');
          grad.addColorStop(0.5, '#6C8490');
          grad.addColorStop(1, '#2D3C44');
          ctx.fillStyle = grad;
          ctx.fillRect(wx, winY, ww, winH);

          // Crisp white window mullions (2-pane modern window)
          ctx.strokeStyle = '#DCE2E0';
          ctx.lineWidth = 2.4;
          ctx.strokeRect(wx + 1, winY + 1, ww - 2, winH - 2);
          ctx.beginPath();
          ctx.moveTo(wx + ww * 0.52, winY);
          ctx.lineTo(wx + ww * 0.52, winY + winH);
          ctx.moveTo(wx, winY + winH * 0.26);
          ctx.lineTo(wx + ww, winY + winH * 0.26);
          ctx.stroke();

          // Subtle sill highlight
          ctx.fillStyle = '#E5E8E6';
          ctx.fillRect(wx - 2, winY + winH + 1, ww + 4, 2.5);
        }
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

function buildBalconyGlassTexture(): THREE.CanvasTexture {
  const width = 256;
  const height = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Glass curtain backdrop
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, '#78929E');
    grad.addColorStop(0.45, '#59727E');
    grad.addColorStop(1, '#3B4F58');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    const floors = 10;
    const floorH = height / floors;

    for (let f = 0; f < floors; f++) {
      const y = f * floorH;
      // White architectural slab spandrel band per floor
      ctx.fillStyle = '#EAECEB';
      ctx.fillRect(0, y, width, floorH * 0.22);

      // Subtle darker lower glass rail
      ctx.fillStyle = 'rgba(20, 34, 40, 0.24)';
      ctx.fillRect(0, y + floorH * 0.66, width, floorH * 0.34);

      // Vertical glazing mullions
      ctx.strokeStyle = '#DCE1DF';
      ctx.lineWidth = 4;
      for (let m = 0; m <= 3; m++) {
        const mx = (m * width) / 3;
        ctx.beginPath();
        ctx.moveTo(mx, y);
        ctx.lineTo(mx, y + floorH);
        ctx.stroke();
      }

      // Horizontal transom
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, y + floorH * 0.66);
      ctx.lineTo(width, y + floorH * 0.66);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function buildCommercialBaseTexture(): THREE.CanvasTexture {
  const width = 1024;
  const height = 256;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Upper green commercial band (2F) + lower dark charcoal retail band (1F) matching exterior render
    ctx.fillStyle = '#257235';
    ctx.fillRect(0, 0, width, height * 0.48);

    ctx.fillStyle = '#383E3D';
    ctx.fillRect(0, height * 0.48, width, height * 0.52);

    // Subtle panel lines
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 1.5;
    for (let x = 0; x < width; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }

    // Storefront & 2F service windows
    for (let i = 0; i < 12; i++) {
      const wx = 26 + i * 82;
      // 2F green-level window
      ctx.fillStyle = '#4B636E';
      ctx.fillRect(wx, 24, 52, 68);
      ctx.strokeStyle = '#DCE2E0';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(wx, 24, 52, 68);

      // 1F dark charcoal commercial window
      ctx.fillStyle = '#2B3A42';
      ctx.fillRect(wx, 142, 52, 86);
      ctx.strokeStyle = '#C8D0CE';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(wx, 142, 52, 86);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export function createImarkFacadeTextures(): ImarkFacadeTextureSet {
  const windowedFacade = buildFacadeCanvas(true, 11);
  const solidPixelFacade = buildFacadeCanvas(false, 29);
  const balconyGlass = buildBalconyGlassTexture();
  const commercialBase = buildCommercialBaseTexture();

  return {
    windowedFacade,
    solidPixelFacade,
    balconyGlass,
    commercialBase,
    dispose: () => {
      windowedFacade.dispose();
      solidPixelFacade.dispose();
      balconyGlass.dispose();
      commercialBase.dispose();
    },
  };
}
