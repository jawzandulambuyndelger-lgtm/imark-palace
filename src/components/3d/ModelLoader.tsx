'use client';

import { useEffect, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { MODEL_PIPELINE_CONFIG } from '@/config/building.config';
import type { ModelSourceMode } from './types';

export interface ModelLoadState {
  mode: ModelSourceMode;
  gltf: GLTF | null;
  progress: number;
  activeUrl: string | null;
  errorMessage: string | null;
}

async function probeGlbAsset(url: string, signal: AbortSignal): Promise<boolean> {
  try {
    const res = await fetch(url, { method: 'HEAD', signal });
    if (!res.ok) return false;
    const contentType = res.headers.get('content-type') || '';
    // Guard against Next.js returning HTML 404/fallback pages
    if (contentType.includes('text/html')) return false;
    return true;
  } catch {
    return false;
  }
}

/**
 * Probes for the final Blender GLB (/models/imark-palace.glb) or optional blockout GLB
 * (/models/imark-palace-blockout.glb), then loads it with Draco decompression & progress reporting.
 * If neither GLB is present yet, cleanly switches to `procedural-blockout` without console errors.
 */
export function useBuildingModelLoader(enabled: boolean): ModelLoadState {
  const [state, setState] = useState<ModelLoadState>({
    mode: 'checking',
    gltf: null,
    progress: 0,
    activeUrl: null,
    errorMessage: null,
  });

  useEffect(() => {
    if (!enabled) return;

    const controller = new AbortController();
    let disposed = false;
    let dracoLoader: DRACOLoader | null = null;
    let loadedScene: THREE.Group | null = null;

    async function run() {
      setState((prev) => ({ ...prev, mode: 'checking', progress: 5, errorMessage: null }));

      const hasFinal = await probeGlbAsset(
        MODEL_PIPELINE_CONFIG.primaryGlbPath,
        controller.signal
      );

      if (disposed) return;

      let targetUrl: string | null = null;
      let targetMode: ModelSourceMode = 'procedural-blockout';

      if (hasFinal) {
        targetUrl = MODEL_PIPELINE_CONFIG.primaryGlbPath;
        targetMode = 'glb-final';
      } else {
        const hasBlockout = await probeGlbAsset(
          MODEL_PIPELINE_CONFIG.blockoutGlbPath,
          controller.signal
        );
        if (disposed) return;
        if (hasBlockout) {
          targetUrl = MODEL_PIPELINE_CONFIG.blockoutGlbPath;
          targetMode = 'glb-blockout';
        }
      }

      if (!targetUrl) {
        setState({
          mode: 'procedural-blockout',
          gltf: null,
          progress: 100,
          activeUrl: null,
          errorMessage: null,
        });
        return;
      }

      const gltfLoader = new GLTFLoader();
      dracoLoader = new DRACOLoader();
      dracoLoader.setDecoderPath(MODEL_PIPELINE_CONFIG.dracoDecoderPath);
      gltfLoader.setDRACOLoader(dracoLoader);

      gltfLoader.load(
        targetUrl,
        (gltf) => {
          if (disposed) return;
          loadedScene = gltf.scene;
          setState({
            mode: targetMode,
            gltf,
            progress: 100,
            activeUrl: targetUrl,
            errorMessage: null,
          });
        },
        (evt) => {
          if (disposed) return;
          const pct =
            evt.lengthComputable && evt.total > 0
              ? Math.min(99, Math.round((evt.loaded / evt.total) * 100))
              : 65;
          setState((prev) => ({ ...prev, progress: pct }));
        },
        (err) => {
          if (disposed) return;
          setState({
            mode: 'procedural-blockout',
            gltf: null,
            progress: 100,
            activeUrl: null,
            errorMessage:
              err instanceof Error ? err.message : 'GLB загварыг ачаалахад алдаа гарлаа.',
          });
        }
      );
    }

    run();

    return () => {
      disposed = true;
      controller.abort();
      if (dracoLoader) {
        dracoLoader.dispose();
      }
      if (loadedScene) {
        loadedScene.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.geometry?.dispose();
            if (Array.isArray(obj.material)) {
              obj.material.forEach((m) => m.dispose());
            } else {
              obj.material?.dispose();
            }
          }
        });
      }
    };
  }, [enabled]);

  return state;
}
