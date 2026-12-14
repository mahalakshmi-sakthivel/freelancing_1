export interface MeasurementFieldDef {
  key: string;
  label: string;
}

export const GARMENT_MEASUREMENT_TEMPLATES: Record<string, MeasurementFieldDef[]> = {
  "Bridal / Designer Blouse": [
    { key: "shoulder", label: "Shoulder" },
    { key: "bust", label: "Bust" },
    { key: "underBust", label: "Under Bust" },
    { key: "waist", label: "Waist" },
    { key: "blouseLength", label: "Blouse Length" },
    { key: "sleeveLength", label: "Sleeve Length" },
    { key: "sleeveRound", label: "Sleeve Round" },
    { key: "armhole", label: "Armhole" },
    { key: "frontNeck", label: "Front Neck Depth" },
    { key: "backNeck", label: "Back Neck Depth" },
  ],
  "Churidar / Salwar": [
    { key: "shoulder", label: "Shoulder" },
    { key: "bust", label: "Chest / Bust" },
    { key: "waist", label: "Waist" },
    { key: "hip", label: "Hip" },
    { key: "topLength", label: "Top Length" },
    { key: "sleeveLength", label: "Sleeve Length" },
    { key: "armhole", label: "Armhole" },
    { key: "bottomLength", label: "Bottom Length" },
    { key: "bottomWaist", label: "Bottom Waist" },
    { key: "ankleRound", label: "Ankle / Mohri" },
  ],
  Kurti: [
    { key: "shoulder", label: "Shoulder" },
    { key: "bust", label: "Chest / Bust" },
    { key: "waist", label: "Waist" },
    { key: "hip", label: "Hip" },
    { key: "kurtiLength", label: "Kurti Length" },
    { key: "sleeveLength", label: "Sleeve Length" },
    { key: "armhole", label: "Armhole" },
    { key: "slitHeight", label: "Slit Height" },
  ],
  "Pavadai Dhavani / Lehenga": [
    { key: "shoulder", label: "Blouse Shoulder" },
    { key: "bust", label: "Blouse Bust" },
    { key: "waist", label: "Blouse Waist" },
    { key: "blouseLength", label: "Blouse Length" },
    { key: "skirtWaist", label: "Skirt Waist" },
    { key: "skirtHip", label: "Skirt Hip" },
    { key: "skirtLength", label: "Skirt Length" },
    { key: "dupattaLength", label: "Dhavani / Dupatta Length" },
  ],
  "Girls' / Kids' Wear": [
    { key: "shoulder", label: "Shoulder" },
    { key: "chest", label: "Chest" },
    { key: "waist", label: "Waist" },
    { key: "bodiceLength", label: "Bodice / Blouse Length" },
    { key: "skirtLength", label: "Skirt / Frock Length" },
    { key: "sleeveLength", label: "Sleeve Length" },
    { key: "armhole", label: "Armhole" },
  ],
};
