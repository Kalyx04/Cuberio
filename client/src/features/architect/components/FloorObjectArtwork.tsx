import { useEffect, useState } from 'react';
import { Circle as KCircle, Group, Image as KImage, Line, Rect, Text } from 'react-konva';
import type { CanvasObject } from '../../../../../shared/layout';

type FloorObjectArtworkProps = {
  object: CanvasObject;
  selected: boolean;
  zoom: number;
};

type SeatPosition = { x: number; y: number; rotation: number };

function seatPositions(object: CanvasObject): SeatPosition[] {
  if (object.capacity === 0 || object.variant === 'SOFA_TABLE') return [];
  const count = Math.max(1, Math.min(16, object.capacity ?? 4));
  if (object.shape === 'ROUND') {
    const radius = Math.min(object.width, object.height) / 2 + 13;
    return Array.from({ length: count }, (_, index) => {
      const angle = (index / count) * Math.PI * 2 - Math.PI / 2;
      return {
        x: object.width / 2 + Math.cos(angle) * radius,
        y: object.height / 2 + Math.sin(angle) * radius,
        rotation: (angle * 180) / Math.PI + 90,
      };
    });
  }

  const perimeter = 2 * (object.width + object.height);
  return Array.from({ length: count }, (_, index) => {
    const distance = ((index + 0.5) / count) * perimeter;
    if (distance < object.width) return { x: distance, y: -13, rotation: 0 };
    if (distance < object.width + object.height)
      return { x: object.width + 13, y: distance - object.width, rotation: 90 };
    if (distance < object.width * 2 + object.height)
      return {
        x: object.width - (distance - object.width - object.height),
        y: object.height + 13,
        rotation: 0,
      };
    return {
      x: -13,
      y: object.height - (distance - object.width * 2 - object.height),
      rotation: 90,
    };
  });
}

function ChairMarkers({ object }: { object: CanvasObject }) {
  return (
    <>
      {seatPositions(object).map((seat, index) => (
        <Group
          key={`seat-${index}`}
          x={seat.x}
          y={seat.y}
          rotation={seat.rotation}
          listening={false}
        >
          <Rect
            x={-11}
            y={-8}
            width={22}
            height={16}
            cornerRadius={5}
            fill="#71808a"
            stroke="#4c5b65"
            strokeWidth={1.4}
            shadowColor="#33424b"
            shadowBlur={3}
            shadowOffsetY={1}
            shadowOpacity={0.2}
          />
          <Rect
            x={-7}
            y={-5}
            width={14}
            height={10}
            cornerRadius={3}
            fill="#aab5ba"
            listening={false}
          />
        </Group>
      ))}
    </>
  );
}

function TableArtwork({ object, selected, zoom }: FloorObjectArtworkProps) {
  const [assetImage, setAssetImage] = useState<HTMLImageElement>();
  useEffect(() => {
    setAssetImage(undefined);
    if (!object.assetPreviewUrl) return;
    const image = new window.Image();
    image.crossOrigin = 'anonymous';
    image.onload = () => setAssetImage(image);
    image.src = object.assetPreviewUrl;
    return () => { image.onload = null; };
  }, [object.assetPreviewUrl]);
  const tableStroke = selected ? '#48634f' : '#8f7958';
  const outlineWidth = (selected ? 2.5 : 1.2) / zoom;
  const labelSize = Math.min(object.width * 0.22, 14 / zoom);
  const seatCount = object.variant === 'SOFA_TABLE' ? 0 : Math.max(0, Math.min(16, object.capacity ?? 4));

  return (
    <>
      <ChairMarkers object={object} />
      {object.shape === 'ROUND' ? (
        <>
          <KCircle
            x={object.width / 2}
            y={object.height / 2}
            radius={object.width / 2}
            fill={object.fill}
            stroke={tableStroke}
            strokeWidth={outlineWidth}
            shadowColor="#6c604e"
            shadowBlur={8}
            shadowOffsetY={3}
            shadowOpacity={0.16}
          />
          <KCircle
            x={object.width / 2}
            y={object.height / 2}
            radius={object.width * 0.38}
            stroke="#ffffff"
            strokeWidth={1 / zoom}
            opacity={0.3}
            listening={false}
          />
        </>
      ) : (
        <Rect
          width={object.width}
          height={object.height}
          cornerRadius={object.shape === 'SQUARE' ? 8 : 12}
          fill={object.fill}
          stroke={tableStroke}
          strokeWidth={outlineWidth}
          shadowColor="#6c604e"
          shadowBlur={8}
          shadowOffsetY={3}
          shadowOpacity={0.16}
        />
      )}
      {assetImage && <KImage image={assetImage} width={object.width} height={object.height} opacity={0.96} listening={false} />}
      <Text
        text={object.tableNumber ?? object.name}
        width={object.width}
        y={object.height / 2 - labelSize * 0.9}
        align="center"
        fontSize={labelSize}
        fontFamily="Georgia"
        fontStyle="bold"
        fill="#3d4039"
      />
      <Text
        text={seatCount === 0 ? 'Sofa table' : `${seatCount} ${seatCount === 1 ? 'seat' : 'seats'}`}
        width={object.width}
        y={object.height / 2 + labelSize * 0.25}
        align="center"
        fontSize={Math.min(9 / zoom, 10)}
        fill="#596158"
      />
    </>
  );
}

function WallArtwork({ object, selected, zoom }: FloorObjectArtworkProps) {
  return (
    <>
      <Rect
        width={object.width}
        height={object.height}
        fill={object.fill}
        stroke={selected ? '#3d5145' : '#454b47'}
        strokeWidth={(selected ? 2 : 1) / zoom}
        shadowColor="#303631"
        shadowBlur={5}
        shadowOffsetY={2}
        shadowOpacity={0.18}
      />
      <Line
        points={[2, 2, object.width - 2, 2]}
        stroke="#ffffff"
        strokeWidth={1 / zoom}
        opacity={0.35}
        listening={false}
      />
    </>
  );
}

function DoorArtwork({ object, selected, zoom }: FloorObjectArtworkProps) {
  const radius = object.width / 2;
  const arcPoints = Array.from({ length: 17 }, (_, index) => {
    const angle = (Math.PI / 2) * (index / 16);
    return [radius * Math.cos(angle), object.height / 2 + radius * Math.sin(angle)];
  }).flat();
  return (
    <>
      <Line
        points={[0, object.height, object.width, object.height]}
        stroke="#4f5751"
        strokeWidth={(selected ? 4 : 3) / zoom}
        lineCap="square"
      />
      <Line
        points={[0, object.height / 2, 0, object.height / 2 + radius]}
        stroke={object.fill}
        strokeWidth={3 / zoom}
        lineCap="round"
      />
      <Line
        points={arcPoints}
        stroke="#7b817b"
        strokeWidth={1.3 / zoom}
        dash={[5 / zoom, 5 / zoom]}
        opacity={0.75}
      />
    </>
  );
}

function WindowArtwork({ object, selected, zoom }: FloorObjectArtworkProps) {
  return (
    <>
      <Rect
        width={object.width}
        height={object.height}
        fill="#d9e8e8"
        stroke={selected ? '#476b70' : '#5c777b'}
        strokeWidth={(selected ? 3 : 2) / zoom}
      />
      <Line
        points={[0, object.height / 2, object.width, object.height / 2]}
        stroke="#6d898d"
        strokeWidth={1.5 / zoom}
        listening={false}
      />
      <Line
        points={[object.width / 2, 0, object.width / 2, object.height]}
        stroke="#6d898d"
        strokeWidth={1.2 / zoom}
        listening={false}
      />
    </>
  );
}

function ZoneArtwork({ object, selected, zoom }: FloorObjectArtworkProps) {
  const labelSize = Math.min(12 / zoom, 18);
  return (
    <>
      <Rect
        width={object.width}
        height={object.height}
        cornerRadius={12}
        fill={object.fill}
        opacity={0.2}
        stroke={selected ? '#697d59' : '#869576'}
        strokeWidth={(selected ? 2.5 : 1.5) / zoom}
        dash={[8 / zoom, 5 / zoom]}
      />
      <Text
        text={object.name}
        width={object.width}
        y={object.height / 2 - labelSize / 2}
        align="center"
        fontSize={labelSize}
        fill="#53624d"
      />
    </>
  );
}

export function FloorObjectArtwork(props: FloorObjectArtworkProps) {
  const { object } = props;
  if (object.type === 'TABLE') return <TableArtwork {...props} />;
  if (object.type === 'WALL') return <WallArtwork {...props} />;
  if (object.type === 'DOOR') return <DoorArtwork {...props} />;
  if (object.type === 'WINDOW') return <WindowArtwork {...props} />;
  return <ZoneArtwork {...props} />;
}
