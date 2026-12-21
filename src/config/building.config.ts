export type FloorCategory = 'parking' | 'commercial' | 'residential';
export type FloorGroupId = 'group-3-6' | 'group-7-9' | 'group-10-12';

export interface FloorConfig {
  id: string;
  floorNumber: number; // -1 for B1, 1..12 for above ground
  shortLabel: string;
  labelMn: string;
  category: FloorCategory;
  groupId: FloorGroupId | null;
  objectName: string; // Semantic 3D node name inside GLB / Three.js scene
  parentGroupName: 'BASE' | 'COMMERCIAL' | 'RESIDENTIAL';
  elevationIndex: number; // Stacking index for temporary blockout
  unitCount: number | null;
  descriptionMn: string;
}

export interface ModelPipelineConfig {
  primaryGlbPath: string;
  blockoutGlbPath: string;
  dracoDecoderPath: string;
  rootObjectName: string;
  fallbackExteriorImage: string;
  aerialImage: string;
  locationAerialImage: string;
  logoImage: string;
  hierarchy: {
    base: string;
    commercial: string;
    residential: string;
  };
}

export const PROJECT_INFO = {
  name: 'IMARK PALACE',
  displayName: 'IMARK Palace',
  headlineMn: 'Таны амьдралын шинэ орон зай.',
  heroSubtitleMn: '12 давхар | 108 айл | 2027 оны IV улирал',
  location: {
    fullAddressMn:
      'Баянзүрх дүүрэг, 41-р хороо, Жуковын хөшөөний зүүн талд, Улаанбаатар хот',
    districtMn: 'Баянзүрх дүүрэг, 41-р хороо',
    landmarkMn: 'Жуковын хөшөөний зүүн талд',
    cityMn: 'Улаанбаатар хот',
    // Approximate map pin coordinates for Zhukov Monument area, Bayanzurkh District, Ulaanbaatar
    // Note: Exact cadastral plot coordinates should be verified with the developer before final launch.
    approximateCoordinates: {
      lat: 47.9182,
      lng: 106.9532,
    },
    verifiedNearbyFromSuppliedMaterials: [
      {
        nameMn: 'Жуковын талбай / Жуковын хөшөө',
        noteMn: 'Төслийн баруун талд байрлах түүхэн дурсгалт талбай.',
      },
      {
        nameMn: 'Монгол Шуудан — 51-р салбар',
        noteMn: 'Төслийн зэргэлдээ байрлах шуудангийн салбар.',
      },
      {
        nameMn: 'Жуков автобусны буудал',
        noteMn:
          'Төслийн урд талд, Энхтайваны өргөн чөлөө дагуу 1–2 минутын алхах зайд байрлах нийтийн тээврийн гол зогсоол.',
      },
      {
        nameMn: 'Нийслэлийн 69-р сургууль',
        noteMn:
          'Төслийн яг хойд талд алхах зайд байрлах улсын ерөнхий боловсролын сургууль.',
      },
      {
        nameMn: 'Баянзүрх дүүргийн ЗДТГ болон Татварын хэлтэс',
        noteMn:
          'Төслийн баруун хойд талд, Их тойруу болон Б.Доржийн гудамжны уулзвар орчимд байрлах төрийн үйлчилгээний цогцолбор.',
      },
      {
        nameMn: 'Отгонтэнгэр их сургууль (ОТИС)',
        noteMn:
          'Төслийн зүүн хойд талд, Баянзүрх дүүргийн 41-р хорооны нутаг дэвсгэрт ойр байрлах дээд боловсролын байгууллага.',
      },
      {
        nameMn: 'Баянзүрх дүүргийн Нэгдсэн эмнэлэг',
        noteMn:
          'Зүүн талд, Энхтайваны өргөн чөлөө дагуу ойр зайд байрлах эрүүл мэндийн төв.',
      },
    ],
  },
  building: {
    totalFloors: 12,
    totalApartments: 108,
    commercialFloorsLabelMn: '1–2 давхар',
    commercialDescriptionMn: 'Худалдаа, үйлчилгээний талбай',
    residentialFloorsLabelMn: '3–12 давхар',
    residentialDescriptionMn: 'Орон сууцны давхар (нийт 108 айл)',
    structureMn: 'Бүрэн цутгамал төмөр бетон хийцтэй',
    handoverTargetMn: '2027 оны IV улирал',
    contractorMn: 'Монкор Констракшн ХХК',
    contractorEn: 'Monkor Construction LLC',
  },
  parking: {
    indoorLevelMn: 'B1 дулаан зогсоол',
    indoorCapacityMn: '30 автомашин',
    outdoorLabelMn: 'Гадна зогсоол',
    outdoorCapacityMn: '50–55 автомашин',
  },
  pricing: {
    startingPricePerSqm: 4_300_000,
    currencySymbol: '₮',
    startingPriceFormattedMn: '4,300,000₮ / м²',
    estimateDisclaimerMn: 'Суурь үнээр тооцсон урьдчилсан дүн.',
    options: [
      {
        id: 'option-1',
        titleMn: 'Төлбөрийн нөхцөл 1',
        downPaymentPercent: 50,
        downPaymentLabelMn: '50% урьдчилгаа',
        termLabelMn: '24–36 сарын хугацаатай',
        interestLabelMn: 'Хүүгүй хуваан төлөх боломж',
        detailsMn:
          'Урьдчилгаа 50% төлөөд үлдэгдэл төлбөрийг 24–36 сарын хугацаанд хүүгүй төлөх нөхцөл.',
      },
      {
        id: 'option-2',
        titleMn: 'Төлбөрийн нөхцөл 2',
        downPaymentPercent: 40,
        downPaymentLabelMn: '40% урьдчилгаа',
        termLabelMn: '23 сарын хуваарь',
        interestLabelMn: 'Сонгогдсон орон сууцанд үйлчилнэ',
        detailsMn:
          'Сонгогдсон орон сууцанд 40% урьдчилгаа төлөөд 23 сарын төлбөрийн хуваариар авах боломж.',
      },
    ],
  },
  sales: {
    phoneDisplay: '7272-1100',
    phoneHref: 'tel:+97672721100',
    hoursMn: '10:00–19:00',
    facebookUrl: 'https://www.facebook.com/IMarkpalace/',
    facebookLabel: 'IMarkpalace',
    ctaLabelMn: 'Борлуулалтын албатай холбогдох',
    inventoryNoticeMn:
      'Орон сууцны бодит захиалгын төлөв, үлдэгдэл болон эцсийн үнийн саналыг борлуулалтын албанаас шууд тодруулна уу.',
  },
} as const;

export const MODEL_PIPELINE_CONFIG: ModelPipelineConfig = {
  primaryGlbPath: '/models/imark-palace.glb',
  blockoutGlbPath: '/models/imark-palace-blockout.glb',
  dracoDecoderPath: 'https://www.gstatic.com/draco/versioned/decoders/1.5.7/',
  rootObjectName: 'IMARK_BUILDING',
  fallbackExteriorImage: '/images/exterior/imark-palace-exterior.webp',
  aerialImage: '/images/exterior/imark-palace-aerial.webp',
  locationAerialImage: '/images/exterior/imark-palace-location-aerial.webp',
  logoImage: '/images/brand/imark-palace-logo.webp',
  hierarchy: {
    base: 'BASE',
    commercial: 'COMMERCIAL',
    residential: 'RESIDENTIAL',
  },
};

export const FLOORS_CONFIG: FloorConfig[] = [
  {
    id: 'floor-b1',
    floorNumber: -1,
    shortLabel: 'B1',
    labelMn: 'B1 давхар — Дулаан зогсоол',
    category: 'parking',
    groupId: null,
    objectName: 'FLOOR_B1',
    parentGroupName: 'BASE',
    elevationIndex: -1,
    unitCount: null,
    descriptionMn: '30 автомашины дотор дулаан зогсоол',
  },
  {
    id: 'floor-01',
    floorNumber: 1,
    shortLabel: '1',
    labelMn: '1-р давхар — Худалдаа, үйлчилгээ',
    category: 'commercial',
    groupId: null,
    objectName: 'FLOOR_01',
    parentGroupName: 'COMMERCIAL',
    elevationIndex: 0,
    unitCount: null,
    descriptionMn: 'Худалдаа, үйлчилгээний талбай',
  },
  {
    id: 'floor-02',
    floorNumber: 2,
    shortLabel: '2',
    labelMn: '2-р давхар — Худалдаа, үйлчилгээ',
    category: 'commercial',
    groupId: null,
    objectName: 'FLOOR_02',
    parentGroupName: 'COMMERCIAL',
    elevationIndex: 1,
    unitCount: null,
    descriptionMn: 'Худалдаа, үйлчилгээний талбай',
  },
  {
    id: 'floor-03',
    floorNumber: 3,
    shortLabel: '3',
    labelMn: '3-р давхар',
    category: 'residential',
    groupId: 'group-3-6',
    objectName: 'FLOOR_03',
    parentGroupName: 'RESIDENTIAL',
    elevationIndex: 2,
    unitCount: 12,
    descriptionMn: '3–6 давхрын төлөвлөлт (A–L, 12 айл)',
  },
  {
    id: 'floor-04',
    floorNumber: 4,
    shortLabel: '4',
    labelMn: '4-р давхар',
    category: 'residential',
    groupId: 'group-3-6',
    objectName: 'FLOOR_04',
    parentGroupName: 'RESIDENTIAL',
    elevationIndex: 3,
    unitCount: 12,
    descriptionMn: '3–6 давхрын төлөвлөлт (A–L, 12 айл)',
  },
  {
    id: 'floor-05',
    floorNumber: 5,
    shortLabel: '5',
    labelMn: '5-р давхар',
    category: 'residential',
    groupId: 'group-3-6',
    objectName: 'FLOOR_05',
    parentGroupName: 'RESIDENTIAL',
    elevationIndex: 4,
    unitCount: 12,
    descriptionMn: '3–6 давхрын төлөвлөлт (A–L, 12 айл)',
  },
  {
    id: 'floor-06',
    floorNumber: 6,
    shortLabel: '6',
    labelMn: '6-р давхар',
    category: 'residential',
    groupId: 'group-3-6',
    objectName: 'FLOOR_06',
    parentGroupName: 'RESIDENTIAL',
    elevationIndex: 5,
    unitCount: 12,
    descriptionMn: '3–6 давхрын төлөвлөлт (A–L, 12 айл)',
  },
  {
    id: 'floor-07',
    floorNumber: 7,
    shortLabel: '7',
    labelMn: '7-р давхар',
    category: 'residential',
    groupId: 'group-7-9',
    objectName: 'FLOOR_07',
    parentGroupName: 'RESIDENTIAL',
    elevationIndex: 6,
    unitCount: 10,
    descriptionMn: '7–9 давхрын төлөвлөлт (A–H, I-1, J — 10 айл)',
  },
  {
    id: 'floor-08',
    floorNumber: 8,
    shortLabel: '8',
    labelMn: '8-р давхар',
    category: 'residential',
    groupId: 'group-7-9',
    objectName: 'FLOOR_08',
    parentGroupName: 'RESIDENTIAL',
    elevationIndex: 7,
    unitCount: 10,
    descriptionMn: '7–9 давхрын төлөвлөлт (A–H, I-1, J — 10 айл)',
  },
  {
    id: 'floor-09',
    floorNumber: 9,
    shortLabel: '9',
    labelMn: '9-р давхар',
    category: 'residential',
    groupId: 'group-7-9',
    objectName: 'FLOOR_09',
    parentGroupName: 'RESIDENTIAL',
    elevationIndex: 8,
    unitCount: 10,
    descriptionMn: '7–9 давхрын төлөвлөлт (A–H, I-1, J — 10 айл)',
  },
  {
    id: 'floor-10',
    floorNumber: 10,
    shortLabel: '10',
    labelMn: '10-р давхар',
    category: 'residential',
    groupId: 'group-10-12',
    objectName: 'FLOOR_10',
    parentGroupName: 'RESIDENTIAL',
    elevationIndex: 9,
    unitCount: 10,
    descriptionMn: '10–12 давхрын төлөвлөлт (A–H, I-2, J — 10 айл)',
  },
  {
    id: 'floor-11',
    floorNumber: 11,
    shortLabel: '11',
    labelMn: '11-р давхар',
    category: 'residential',
    groupId: 'group-10-12',
    objectName: 'FLOOR_11',
    parentGroupName: 'RESIDENTIAL',
    elevationIndex: 10,
    unitCount: 10,
    descriptionMn: '10–12 давхрын төлөвлөлт (A–H, I-2, J — 10 айл)',
  },
  {
    id: 'floor-12',
    floorNumber: 12,
    shortLabel: '12',
    labelMn: '12-р давхар',
    category: 'residential',
    groupId: 'group-10-12',
    objectName: 'FLOOR_12',
    parentGroupName: 'RESIDENTIAL',
    elevationIndex: 11,
    unitCount: 10,
    descriptionMn: '10–12 давхрын төлөвлөлт (A–H, I-2, J — 10 айл)',
  },
];

export const RESIDENTIAL_FLOORS = FLOORS_CONFIG.filter(
  (floor) => floor.category === 'residential'
);

export function getFloorByNumber(floorNumber: number): FloorConfig | undefined {
  return FLOORS_CONFIG.find((floor) => floor.floorNumber === floorNumber);
}
