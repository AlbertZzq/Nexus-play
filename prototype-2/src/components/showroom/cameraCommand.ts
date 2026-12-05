export type CameraCommand =
  | { type: 'rotate'; x: number; y: number }
  | { type: 'zoom'; direction: -1 | 1 }
  | { type: 'reset' }

export type CameraView = { yaw: number; pitch: number; zoom: number }
