function unsplash(id: string, width = 1600) {
  return `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${width}&q=80`;
}

export const photos = {
  heroCaveMouth: unsplash("1659990506443-02edbe5eca8c", 2400),
  meadow: unsplash("1500382017468-9049fed747ef", 2000),
  mountainRidge: unsplash("1469474968028-56623f02e42e", 2400),
  wildflowers: unsplash("1416879595882-3373a0480b5b", 2000),
  personGrass: unsplash("1506126613408-eca07ce68773", 2000),
  personBench: unsplash("1500530855697-b586d89ba3ee", 2000),
  caveEntrance: unsplash("1714829732325-e0a0992cc936"),
  caveForestRiver: unsplash("1667759866418-133ad05eb6ee"),
  stalactites: unsplash("1768189870334-14f3277f6187"),
  caveLit: unsplash("1768189870368-2d978a4bca92"),
  caveDim: unsplash("1768189869026-e1ed7a4093b0"),
  caveFormations: unsplash("1774849951056-b8f96100a0dc"),
  caveCeiling: unsplash("1766949205370-34936fbe672b"),
  sunForest: unsplash("1441974231531-c6227db76b6e"),
  denseForest: unsplash("1448375240586-882707db888b"),
  mossyForest: unsplash("1511497584788-876760111969"),
  darkForest: unsplash("1542273917363-3b1817f69a2d"),
  mountains: unsplash("1464822759023-fed622ff2c3b"),
  fogMountains: unsplash("1470071459604-3b5ec3a7fe05"),
  alpineLake: unsplash("1501785888041-af3ef285b470"),
  canyon: unsplash("1519904981063-b0cf448d479e"),
  hiking: unsplash("1551632811-561732d1e306"),
  karstRiver: unsplash("1770793730504-8662f1515e54"),
  mountainLake: unsplash("1426604966848-d7adac402bff"),
} as const;
