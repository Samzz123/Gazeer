import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const mediaPipeGlobalPlugin = {
  name: 'mediapipe-face-mesh-global',
  enforce: 'pre' as const,
  resolveId(source: string) {
    if (source === '@mediapipe/face_mesh') return '\0mediapipe-face-mesh-global'
  },
  load(id: string) {
    if (id === '\0mediapipe-face-mesh-global') {
      return 'export const FaceMesh = globalThis.FaceMesh;'
    }
  },
}

export default defineConfig({
  plugins: [mediaPipeGlobalPlugin, react()],
})
