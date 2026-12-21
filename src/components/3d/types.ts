export type ModelSourceMode =
  | 'checking'
  | 'glb-final'
  | 'glb-blockout'
  | 'procedural-blockout'
  | 'error';

export type ExteriorZoneId =
  | 'overview'
  | 'outdoor-parking'
  | 'playground'
  | 'b1-parking'
  | 'waste-station';

export interface ExteriorZoneConfig {
  id: ExteriorZoneId;
  labelMn: string;
  descriptionMn: string;
  cameraPos: { x: number; y: number; z: number };
  cameraTarget: { x: number; y: number; z: number };
}

export const EXTERIOR_ZONES: ExteriorZoneConfig[] = [
  {
    id: 'overview',
    labelMn: 'Ерөнхий харагдац',
    descriptionMn: 'IMARK Palace 12 давхар барилга болон гадна орчны 360° ерөнхий зураглал.',
    cameraPos: { x: -18.5, y: 15.8, z: 20.5 },
    cameraTarget: { x: 0.4, y: 3.6, z: 0.4 },
  },
  {
    id: 'outdoor-parking',
    labelMn: 'Гадна зогсоол (50–55)',
    descriptionMn: 'Барилгын гадна талбайд төлөвлөгдсөн 50–55 автомашины ил зогсоол.',
    cameraPos: { x: -10.8, y: 7.4, z: 16.4 },
    cameraTarget: { x: -2.6, y: 0.3, z: 6.2 },
  },
  {
    id: 'playground',
    labelMn: 'Тоглоомын талбай',
    descriptionMn: 'Хотхоны дотоод хэсэгт байрлах хүүхдийн тоглоомын аюулгүй талбай.',
    cameraPos: { x: -12.6, y: 6.8, z: 2.8 },
    cameraTarget: { x: -6.8, y: 0.5, z: -4.9 },
  },
  {
    id: 'b1-parking',
    labelMn: 'B1 дулаан зогсоол (30)',
    descriptionMn: 'Барилгын доорх B1 давхрын 30 автомашины дулаан зогсоол ба үндсэн орц.',
    cameraPos: { x: -8.2, y: 5.8, z: 7.8 },
    cameraTarget: { x: -0.6, y: 0.9, z: 0.9 },
  },
  {
    id: 'waste-station',
    labelMn: 'Хогийн цэг',
    descriptionMn: 'Ангилан ялгах зориулалт бүхий хогийн цэг болон явган хүний зам.',
    cameraPos: { x: -14.6, y: 4.8, z: 12.2 },
    cameraTarget: { x: -10.4, y: 0.35, z: 7.1 },
  },
];

export type CameraPreset = 'overview' | 'floor-focus' | 'top-down' | 'exterior-zone';

export interface ViewerCameraRequest {
  preset: CameraPreset;
  floorNumber: number | null;
  exteriorZoneId?: ExteriorZoneId;
  nonce: number;
}

export interface BuildingSceneProps {
  selectedFloor: number | null;
  hoveredFloor: number | null;
  selectedApartmentId: string | null;
  hoveredApartmentId: string | null;
  showFloorLabels: boolean;
  reducedMotion: boolean;
  onSelectFloor: (floorNumber: number | null) => void;
  onHoverFloor: (floorNumber: number | null) => void;
  onSelectApartment: (apartmentId: string) => void;
  onHoverApartment: (apartmentId: string | null) => void;
}
