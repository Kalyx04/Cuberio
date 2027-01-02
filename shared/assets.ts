export type PolyHavenAsset = {
  id: string;
  name: string;
  category: string;
  tags: string[];
  thumbnailUrl: string;
  sourceUrl: string;
  source: 'POLYHAVEN' | 'KENNEY' | 'QUATERNIUS';
};
