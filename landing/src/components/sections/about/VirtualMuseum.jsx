import palace from "../../../assets/museum/palace.jpg";
import royalHut from "../../../assets/museum/royal-hut.jpg";
import igisabo from "../../../assets/museum/igisabo.jpg";
import imigongo from "../../../assets/museum/imigongo.jpg";
import inanga from "../../../assets/museum/inanga.jpg";
import agaseke from "../../../assets/museum/agaseke.jpg";
import igisoro from "../../../assets/museum/igisoro.jpg";
import pottery from "../../../assets/museum/pottery.jpg";
import intore from "../../../assets/museum/intore.jpg";
import elder from "../../../assets/museum/elder.jpg";
import kigeli from "../../../assets/museum/kigeli.jpg";
import "../../../styles/museum.css";

const HALF_WIDTH = 700;
const FLOOR_Y = 330;
const CEILING_Y = -470;
const NEAR_Z = 800;
const FAR_Z = -3200;
const SEGMENT = 400;
const SEGMENTS = (NEAR_Z - FAR_Z) / SEGMENT;
const ROOM_HEIGHT = FLOOR_Y - CEILING_Y;
const ROOM_WIDTH = HALF_WIDTH * 2;
const LEFT_WALL = [
  { img: imigongo, name: "Imigongo", z: 150 },
  { img: inanga, name: "Inanga", z: -500 },
  { img: agaseke, name: "Agaseke", z: -1150 },
  { img: intore, name: "Intore", z: -1800, tall: true },
  { img: kigeli, name: "Kigeli IV Rwabugiri", z: -2450, tall: true },
];
const RIGHT_WALL = [
  { img: igisabo, name: "Igisabo n'Icyansi", z: 150 },
  { img: pottery, name: "Ububumbyi", z: -500, tall: true },
  { img: igisoro, name: "Igisoro", z: -1150, tall: true },
  { img: elder, name: "Abakurambere", z: -1800, tall: true },
  { img: royalHut, name: "Inzu y'Umwami", z: -2450 },
];

const DUST = Array.from({ length: 36 }, (_, i) => ({
  left: (i * 37.3) % 100,
  top: (i * 53.7) % 85,
  size: 1.5 + ((i * 7) % 4) * 0.7,
  delay: -((i * 1.7) % 12),
  duration: 10 + ((i * 3) % 8),
}));

const at = (x, y, z, rotate = "") => ({
  transform: `translate3d(${x}px, ${y}px, ${z}px) ${rotate}`,
});

function Plane({ className, width, height, style }) {
  return (
    <div
      className={`museum-plane ${className}`}
      style={{
        width,
        height,
        marginLeft: -width / 2,
        marginTop: -height / 2,
        ...style,
      }}
    />
  );
}

function Exhibit({ item, side }) {
  const width = item.tall ? 260 : 340;
  const height = item.tall ? 360 : 260;
  const x = side === "left" ? -HALF_WIDTH + 2 : HALF_WIDTH - 2;
  const rotate = side === "left" ? "rotateY(90deg)" : "rotateY(-90deg)";
  return (
    <div
      className="museum-exhibit"
      style={{
        width,
        height,
        marginLeft: -width / 2,
        marginTop: -height / 2,
        ...at(x, -40, item.z, rotate),
      }}
    >
      <div className="museum-spot" />
      <div className="museum-frame">
        <img src={item.img} alt="" draggable="false" />
      </div>
      <div className="museum-plaque">{item.name}</div>
    </div>
  );
}

export default function VirtualMuseum({ running }) {
  const segments = Array.from(
    { length: SEGMENTS },
    (_, i) => NEAR_Z - SEGMENT / 2 - i * SEGMENT,
  );

  return (
    <div className="museum-viewport" aria-hidden="true">
      <div className="museum-scale">
        <div className={`museum-world ${running ? "is-running" : ""}`}>
          {segments.map((z, i) => (
            <div key={z} className="museum-group">
              <Plane
                className="museum-floor"
                width={ROOM_WIDTH}
                height={SEGMENT + 2}
                style={at(0, FLOOR_Y, z, "rotateX(90deg)")}
              />
              <Plane
                className="museum-ceiling"
                width={ROOM_WIDTH}
                height={SEGMENT + 2}
                style={at(0, CEILING_Y, z, "rotateX(-90deg)")}
              />
              <Plane
                className="museum-wall"
                width={SEGMENT + 2}
                height={ROOM_HEIGHT}
                style={{
                  ...at(
                    -HALF_WIDTH,
                    (FLOOR_Y + CEILING_Y) / 2,
                    z,
                    "rotateY(90deg)",
                  ),
                  "--shade": i / SEGMENTS,
                }}
              />
              <Plane
                className="museum-wall"
                width={SEGMENT + 2}
                height={ROOM_HEIGHT}
                style={{
                  ...at(
                    HALF_WIDTH,
                    (FLOOR_Y + CEILING_Y) / 2,
                    z,
                    "rotateY(-90deg)",
                  ),
                  "--shade": i / SEGMENTS,
                }}
              />
            </div>
          ))}

          {LEFT_WALL.map((item) => (
            <Exhibit key={item.name} item={item} side="left" />
          ))}
          {RIGHT_WALL.map((item) => (
            <Exhibit key={item.name} item={item} side="right" />
          ))}

          <div
            className="museum-endwall"
            style={{
              width: ROOM_WIDTH,
              height: ROOM_HEIGHT,
              marginLeft: -HALF_WIDTH,
              marginTop: -ROOM_HEIGHT / 2,
              ...at(0, (FLOOR_Y + CEILING_Y) / 2, FAR_Z),
            }}
          >
            <div className="museum-endwall-frame">
              <img src={palace} alt="" draggable="false" />
            </div>
            <div className="museum-endwall-title">
              <span>Ingoro y&apos;Umwami</span>
              <small>Nyanza · Rwanda</small>
            </div>
          </div>
        </div>
      </div>

      <div className="museum-glow" />
      <div className="museum-beams">
        <span style={{ left: "18%", animationDelay: "0s" }} />
        <span style={{ left: "44%", animationDelay: "-3s" }} />
        <span style={{ left: "70%", animationDelay: "-6s" }} />
      </div>
      <div className="museum-dust">
        {DUST.map((d, i) => (
          <span
            key={i}
            style={{
              left: `${d.left}%`,
              top: `${d.top}%`,
              width: d.size,
              height: d.size,
              animationDelay: `${d.delay}s`,
              animationDuration: `${d.duration}s`,
            }}
          />
        ))}
      </div>
      <div className="museum-vignette" />
    </div>
  );
}
