import { useState } from "react";
import { MapContainer, TileLayer, CircleMarker, Polyline, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import "./App.css";

const initialRecords = [
  { id: 1, type: "เศษอาหาร", category: "อินทรีย์", weight: 42, date: "วันนี้" },
  { id: 2, type: "พลาสติก", category: "รีไซเคิล", weight: 28, date: "วันนี้" },
  { id: 3, type: "กระดาษ", category: "รีไซเคิล", weight: 19, date: "วันนี้" },
  { id: 4, type: "ใบไม้และกิ่งไม้", category: "อินทรีย์", weight: 35, date: "วันนี้" },
];

const demoTrucks = [
  {
    id: "HCM-01",
    city: "เขต 1",
    destination: "โรงเผาขยะตัวอย่าง",
    waste: "ขยะทั่วไป",
    weight: 3200,
    distanceKm: 18,
    speedKmh: 30,
    status: "กำลังเดินทาง",
    position: [10.7769, 106.7009],
  },
  {
    id: "HCM-02",
    city: "เขต 7",
    destination: "โรงเผาขยะตัวอย่าง",
    waste: "ขยะอินทรีย์",
    weight: 2450,
    distanceKm: 11,
    speedKmh: 25,
    status: "กำลังเดินทาง",
    position: [10.7376, 106.7218],
  },
  {
    id: "HCM-03",
    city: "เมืองถูดึ๊ก",
    destination: "โรงเผาขยะตัวอย่าง",
    waste: "ขยะผสม",
    weight: 4100,
    distanceKm: 27,
    speedKmh: 35,
    status: "กำลังเดินทาง",
    position: [10.8231, 106.6297],
  },
  {
    id: "HCM-04",
    city: "เขต 5",
    destination: "โรงเผาขยะตัวอย่าง",
    waste: "ขยะรีไซเคิล",
    weight: 1800,
    distanceKm: 0,
    speedKmh: 25,
    status: "ถึงโรงงานแล้ว",
    position: [10.7540, 106.6630],
  },
];
const wasteSources = [
  { id: "D1", name: "เขต 1", wasteTons: 32, position: [10.7769, 106.7009] },
  { id: "D7", name: "เขต 7", wasteTons: 24.5, position: [10.7376, 106.7218] },
  { id: "TD", name: "เมืองถูดึ๊ก", wasteTons: 41, position: [10.8231, 106.6297] },
  { id: "D5", name: "เขต 5", wasteTons: 18, position: [10.7540, 106.6630] },
];

const facilityCandidates = [
  { id: "A", name: "ตัวเลือก A", position: [10.7000, 106.6500] },
  { id: "B", name: "ตัวเลือก B", position: [10.7800, 106.6800] },
  { id: "C", name: "ตัวเลือก C", position: [10.7400, 106.6100] },
];
const menuItems = [
  { id: "dashboard", label: "ภาพรวม", icon: "▦" },
  { id: "assessment", label: "ประเมินขยะ", icon: "♧" },
  { id: "optimization", label: "วิเคราะห์การผลิต", icon: "⚙" },
  { id: "production", label: "ผลการผลิต", icon: "▤" },
  { id: "reports", label: "รายงาน", icon: "▧" },
  { id: "tracking", label: "ติดตามรถขนขยะ", icon: "🚚" },
  { id: "locationOptimization", label: "วิเคราะห์ตำแหน่งโรงงาน", icon: "📍" },
];

function App() {
  const [activePage, setActivePage] = useState("dashboard");
  const [records, setRecords] = useState(initialRecords);
  const [wasteType, setWasteType] = useState("เศษอาหาร");
  const [weight, setWeight] = useState("");
  const [notice, setNotice] = useState("");
  const [selectedTruckId, setSelectedTruckId] = useState(null);

  const totalWaste = records.reduce((sum, item) => sum + item.weight, 0);
  const organicWaste = records
    .filter((item) => item.category === "อินทรีย์")
    .reduce((sum, item) => sum + item.weight, 0);

  function addRecord(event) {
    event.preventDefault();

    if (!weight || Number(weight) <= 0) {
      setNotice("กรุณากรอกน้ำหนักให้มากกว่า 0");
      return;
    }

    const category = ["เศษอาหาร", "ใบไม้และกิ่งไม้"].includes(wasteType)
      ? "อินทรีย์"
      : "รีไซเคิล";

    setRecords([
      ...records,
      {
        id: Date.now(),
        type: wasteType,
        category,
        weight: Number(weight),
        date: "วันนี้",
      },
    ]);

    setWeight("");
    setNotice("เพิ่มข้อมูลขยะเรียบร้อยแล้ว");
  }

  function renderDashboard() {
    return (
      <>
        <div className="page-heading">
          <div>
            <p className="eyebrow">OVERVIEW</p>
            <h1>ภาพรวมการจัดการขยะ</h1>
            <p className="subheading">
              สรุปข้อมูลขยะและศักยภาพการนำกลับมาใช้ประโยชน์
            </p>
          </div>
          <span className="date-chip">ข้อมูลจำลอง · วันนี้</span>
        </div>

        <div className="metric-grid">
          <MetricCard
            label="ขยะทั้งหมด"
            value={`${totalWaste} kg`}
            detail="ปริมาณขยะที่บันทึก"
            icon="♻"
            color="green"
          />
          <MetricCard
            label="ขยะอินทรีย์"
            value={`${organicWaste} kg`}
            detail={`${totalWaste ? Math.round((organicWaste / totalWaste) * 100) : 0}% ของขยะทั้งหมด`}
            icon="❋"
            color="orange"
          />
          <MetricCard
            label="คาดการณ์ขยะ"
            value="168 kg"
            detail="ตัวอย่างการคาดการณ์วันถัดไป"
            icon="⌁"
            color="blue"
          />
          <MetricCard
            label="ศักยภาพพลังงาน"
            value="42 kWh"
            detail="ค่าประมาณเพื่อการสาธิต"
            icon="ϟ"
            color="purple"
          />
        </div>

        <div className="content-grid">
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h2>องค์ประกอบขยะ</h2>
                <p>สัดส่วนจากข้อมูลที่บันทึกในระบบ</p>
              </div>
              <span className="panel-tag">จำลอง</span>
            </div>

            <div className="composition">
              <div className="composition-row">
                <div className="composition-label">
                  <span className="dot green-dot" /> ขยะอินทรีย์
                  <strong>{organicWaste} kg</strong>
                </div>
                <div className="bar-track">
                  <div
                    className="bar-fill green-fill"
                    style={{ width: `${totalWaste ? (organicWaste / totalWaste) * 100 : 0}%` }}
                  />
                </div>
              </div>
              <div className="composition-row">
                <div className="composition-label">
                  <span className="dot blue-dot" /> ขยะรีไซเคิล
                  <strong>{totalWaste - organicWaste} kg</strong>
                </div>
                <div className="bar-track">
                  <div
                    className="bar-fill blue-fill"
                    style={{ width: `${totalWaste ? ((totalWaste - organicWaste) / totalWaste) * 100 : 0}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="insight-box">
              <span className="insight-icon">✦</span>
              <div>
                <strong>AI Insight · ตัวอย่าง</strong>
                <p>
                  ขยะอินทรีย์สามารถนำไปประเมินศักยภาพการผลิตพลังงานหรือวัสดุปรับปรุงดินได้
                  ควรตรวจสอบความชื้นและสิ่งปนเปื้อนก่อนเลือกแนวทาง
                </p>
              </div>
            </div>
          </section>

          <section className="panel">
            <div className="panel-heading">
              <div>
                <h2>รายการขยะล่าสุด</h2>
                <p>ข้อมูลที่บันทึกในต้นแบบ</p>
              </div>
              <button className="text-button" onClick={() => setActivePage("assessment")}>
                เพิ่มข้อมูล ＋
              </button>
            </div>

            <div className="record-list">
              {records.slice(-5).reverse().map((record) => (
                <div className="record-row" key={record.id}>
                  <div className="record-icon">♻</div>
                  <div className="record-info">
                    <strong>{record.type}</strong>
                    <span>{record.category} · {record.date}</span>
                  </div>
                  <strong className="record-weight">{record.weight} kg</strong>
                </div>
              ))}
            </div>
          </section>
        </div>
      </>
    );
  }

  function renderAssessment() {
    return (
      <>
        <div className="page-heading">
          <div>
            <p className="eyebrow">WASTE ASSESSMENT</p>
            <h1>ประเมินและบันทึกขยะ</h1>
            <p className="subheading">เพิ่มข้อมูลขยะเพื่อใช้ในการวิเคราะห์</p>
          </div>
        </div>

        <section className="panel form-panel">
          <h2>บันทึกข้อมูลขยะ</h2>
          <p className="panel-description">
            ส่วนนี้เป็นการบันทึกข้อมูลตัวอย่าง ยังไม่ได้เชื่อมต่อระบบจำแนกภาพ AI
          </p>

          <form onSubmit={addRecord} className="waste-form">
            <label>
              ประเภทขยะ
              <select value={wasteType} onChange={(event) => setWasteType(event.target.value)}>
                <option>เศษอาหาร</option>
                <option>ใบไม้และกิ่งไม้</option>
                <option>พลาสติก</option>
                <option>กระดาษ</option>
                <option>ขยะทั่วไป</option>
                <option>ขยะอื่น ๆ</option>
              </select>
            </label>

            <label>
              น้ำหนัก (กิโลกรัม)
              <input
                type="number"
                min="0.1"
                step="0.1"
                placeholder="เช่น 12.5"
                value={weight}
                onChange={(event) => setWeight(event.target.value)}
              />
            </label>

            <button className="primary-button" type="submit">บันทึกข้อมูล</button>
            {notice && <p className="form-notice">{notice}</p>}
          </form>
        </section>
      </>
    );
  }

  function renderOptimization() {
    return (
      <>
        <div className="page-heading">
          <div>
            <p className="eyebrow">ANALYSIS</p>
            <h1>วิเคราะห์แนวทางการใช้ประโยชน์</h1>
            <p className="subheading">ตัวอย่างแนวทางประเมินวัตถุดิบและข้อจำกัด</p>
          </div>
        </div>

        <div className="content-grid">
          <section className="panel">
            <h2>วัตถุดิบที่มีข้อมูล</h2>
            <p className="panel-description">ระบบใช้รายการที่บันทึกไว้เป็นข้อมูลตั้งต้น</p>
            <div className="simple-stat">
              <span>ขยะอินทรีย์</span>
              <strong>{organicWaste} kg</strong>
            </div>
            <div className="simple-stat">
              <span>ขยะทั้งหมด</span>
              <strong>{totalWaste} kg</strong>
            </div>
          </section>

          <section className="panel">
            <h2>ข้อเสนอเบื้องต้น</h2>
            <div className="recommendation">
              <span className="recommendation-mark">01</span>
              <div>
                <strong>ตรวจสอบคุณสมบัติวัตถุดิบ</strong>
                <p>ควรวัดความชื้น สิ่งปนเปื้อน และองค์ประกอบก่อนเลือกกระบวนการ</p>
              </div>
            </div>
            <div className="recommendation">
              <span className="recommendation-mark">02</span>
              <div>
                <strong>เลือกแนวทางให้เหมาะกับชนิดขยะ</strong>
                <p>ขยะต่างประเภทอาจเหมาะกับการรีไซเคิล ผลิตเชื้อเพลิง หรือการจัดการรูปแบบอื่น</p>
              </div>
            </div>
            <p className="disclaimer">
              ผลลัพธ์ส่วนนี้เป็นแนวทางจำลอง ไม่ใช่ผลการคำนวณหรือคำแนะนำจาก AI ที่ผ่านการทดสอบ
            </p>
          </section>
        </div>
      </>
    );
  }

  function renderProduction() {
    return (
      <>
        <div className="page-heading">
          <div>
            <p className="eyebrow">PRODUCTION & EVALUATION</p>
            <h1>ผลการผลิตและประเมินผล</h1>
            <p className="subheading">พื้นที่สำหรับบันทึกผลทดลองจริงในขั้นตอนถัดไป</p>
          </div>
        </div>

        <section className="panel">
          <div className="empty-state">
            <div className="empty-icon">▤</div>
            <h2>ยังไม่มีผลการทดลอง</h2>
            <p>เมื่อมีข้อมูลการผลิตและผลตรวจวัด สามารถเพิ่มข้อมูลเพื่อเปรียบเทียบกับค่าที่คาดการณ์ได้</p>
          </div>
        </section>
      </>
    );
  }

  function renderReports() {
    return (
      <>
        <div className="page-heading">
          <div>
            <p className="eyebrow">REPORTS</p>
            <h1>รายงานสรุป</h1>
            <p className="subheading">สรุปข้อมูลที่บันทึกไว้ในต้นแบบ</p>
          </div>
        </div>

        <section className="panel">
          <div className="report-summary">
            <div>
              <span>จำนวนรายการ</span>
              <strong>{records.length}</strong>
            </div>
            <div>
              <span>น้ำหนักรวม</span>
              <strong>{totalWaste} kg</strong>
            </div>
            <div>
              <span>ขยะอินทรีย์</span>
              <strong>{organicWaste} kg</strong>
            </div>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ประเภทขยะ</th>
                  <th>หมวดหมู่</th>
                  <th>น้ำหนัก</th>
                  <th>วันที่</th>
                </tr>
              </thead>
              <tbody>
                {records.map((record) => (
                  <tr key={record.id}>
                    <td>{record.type}</td>
                    <td>{record.category}</td>
                    <td>{record.weight} kg</td>
                    <td>{record.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

        </section>
      </>
    );
  }
  function renderLocationOptimization() {
  const calculateDistanceKm = (pointA, pointB) => {
    const toRadians = (degrees) => (degrees * Math.PI) / 180;
    const [lat1, lon1] = pointA;
    const [lat2, lon2] = pointB;

    const earthRadiusKm = 6371;
    const dLat = toRadians(lat2 - lat1);
    const dLon = toRadians(lon2 - lon1);

    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRadians(lat1)) *
        Math.cos(toRadians(lat2)) *
        Math.sin(dLon / 2) ** 2;

    return earthRadiusKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  };

  const results = facilityCandidates
    .map((candidate) => {
      const totalTonneKm = wasteSources.reduce((sum, source) => {
        const distance = calculateDistanceKm(
          source.position,
          candidate.position
        );

        return sum + source.wasteTons * distance;
      }, 0);

      return { ...candidate, totalTonneKm };
    })
    .sort((a, b) => a.totalTonneKm - b.totalTonneKm);

  const bestCandidate = results[0];

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">FACILITY LOCATION ANALYSIS</p>
          <h1>วิเคราะห์ตำแหน่งโรงงาน</h1>
          <p className="subheading">
            เปรียบเทียบตำแหน่งตัวอย่างจากปริมาณขยะและระยะทางขนส่ง
          </p>
        </div>
        <span className="date-chip">ข้อมูลจำลอง</span>
      </div>

      <section className="panel">
        <h2>ผลเปรียบเทียบตำแหน่ง</h2>
        <p className="panel-description">
          ใช้ตัวชี้วัดตัน·กิโลเมตรรวม (ตัน × ระยะทาง) ค่ายิ่งต่ำ
          ภาระขนส่งในแบบจำลองยิ่งน้อย
        </p>

        <div className="simple-stat">
          <span>ตำแหน่งที่ได้คะแนนดีที่สุดในชุดข้อมูลนี้</span>
          <strong>{bestCandidate.name}</strong>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>อันดับ</th>
                <th>ตำแหน่ง</th>
                <th>ตัน·กิโลเมตรรวม</th>
              </tr>
            </thead>
            <tbody>
              {results.map((result, index) => (
                <tr key={result.id}>
                  <td>{index + 1}</td>
                  <td>{result.name}</td>
                  <td>{result.totalTonneKm.toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel" style={{ marginTop: 20 }}>
        <h2>แผนที่ตำแหน่งตัวเลือก</h2>
        <p className="panel-description">
          หมุดสีเขียวคือแหล่งขยะ หมุดสีแดงคือตำแหน่งโรงงานที่นำมาเปรียบเทียบ
        </p>

        <MapContainer
          center={[10.77, 106.67]}
          zoom={11}
          className="truck-map"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {wasteSources.map((source) => (
            <CircleMarker
              key={source.id}
              center={source.position}
              radius={7}
              pathOptions={{
                color: "#15803d",
                fillColor: "#22c55e",
                fillOpacity: 0.9,
              }}
            >
              <Popup>
                {source.name}
                <br />
                ขยะจำลอง {source.wasteTons} ตัน
              </Popup>
            </CircleMarker>
          ))}

          {results.map((candidate) => (
            <CircleMarker
              key={candidate.id}
              center={candidate.position}
              radius={10}
              pathOptions={{
                color: "#b91c1c",
                fillColor: "#ef4444",
                fillOpacity: 0.9,
              }}
            >
              <Popup>
                {candidate.name}
                <br />
                ตัน·กิโลเมตรรวม: {candidate.totalTonneKm.toFixed(1)}
              </Popup>
            </CircleMarker>
          ))}
        </MapContainer>
      </section>

      <p className="disclaimer">
        ผลนี้เป็นการคำนวณระยะทางเส้นตรงจากพิกัดจำลอง
        ยังไม่รวมระยะทางถนน ราคาที่ดิน ข้อกำหนดผังเมือง
        หรือข้อจำกัดด้านสิ่งแวดล้อม จึงยังใช้ตัดสินใจตั้งโรงงานจริงไม่ได้
      </p>
    </>
  );
}
  function renderTracking() {
  const activeTrucks = demoTrucks.filter(
    (truck) => truck.status === "กำลังเดินทาง"
  );

  const totalWeight = demoTrucks.reduce(
    (sum, truck) => sum + truck.weight,
    0
  );

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">TRUCK TRACKING · DEMO</p>
          <h1>ติดตามรถขนขยะ</h1>
          <p className="subheading">
            พื้นที่ตัวอย่าง: นครโฮจิมินห์ ประเทศเวียดนาม · ข้อมูลจำลอง
          </p>
        </div>
        <span className="date-chip">จำลองการเดินทาง</span>
      </div>

      <div className="metric-grid">
        <MetricCard
          label="รถทั้งหมด"
          value={`${demoTrucks.length} คัน`}
          detail="รถในชุดข้อมูลตัวอย่าง"
          icon="🚚"
          color="blue"
        />
        <MetricCard
          label="กำลังเดินทาง"
          value={`${activeTrucks.length} คัน`}
          detail="ยังไม่ถึงโรงงาน"
          icon="⌁"
          color="green"
        />
        <MetricCard
          label="ถึงโรงงานแล้ว"
          value={`${demoTrucks.length - activeTrucks.length} คัน`}
          detail="สถานะจำลอง"
          icon="✓"
          color="purple"
        />
        <MetricCard
          label="น้ำหนักขยะรวม"
          value={`${(totalWeight / 1000).toFixed(2)} ตัน`}
          detail="น้ำหนักจากรถทั้งหมด"
          icon="♻"
          color="orange"
        />
      </div>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>รายการรถขนขยะ</h2>
            <p>คำนวณ ETA จากระยะทางที่เหลือและความเร็วเฉลี่ยจำลอง</p>
          </div>
          <span className="panel-tag">Dummy Data</span>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>รหัสรถ</th>
                <th>พื้นที่ต้นทาง</th>
                <th>ประเภทขยะ</th>
                <th>น้ำหนัก</th>
                <th>ระยะทางเหลือ</th>
                <th>ความเร็วเฉลี่ย</th>
                <th>เวลาถึงโดยประมาณ</th>
                <th>สถานะ</th>
              </tr>
            </thead>
            <tbody>
              {demoTrucks.map((truck) => {
                const etaMinutes =
                  truck.speedKmh > 0
                    ? Math.ceil((truck.distanceKm / truck.speedKmh) * 60)
                    : 0;

                return (
                  <tr key={truck.id}>
                    <td>
                      <button
                        className="truck-link"
                        onClick={() => setSelectedTruckId(truck.id)}
                      >
                        {truck.id}
                      </button>
                    </td>
                    <td>{truck.city}</td>
                    <td>{truck.waste}</td>
                    <td>{truck.weight.toLocaleString()} kg</td>
                    <td>{truck.distanceKm} km</td>
                    <td>{truck.speedKmh} km/h</td>
                    <td>
                      {truck.status === "ถึงโรงงานแล้ว"
                        ? "ถึงแล้ว"
                        : etaMinutes < 60
                          ? `ประมาณ ${etaMinutes} นาที`
                          : `ประมาณ ${Math.floor(etaMinutes / 60)} ชม. ${etaMinutes % 60} นาที`}
                    </td>
                    <td>
                      <span className="panel-tag">
                        {truck.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {selectedTruckId && (() => {
  const selectedTruck = demoTrucks.find(
    (truck) => truck.id === selectedTruckId
  );

  if (!selectedTruck) return null;

  const facilityPosition = [10.7000, 106.6500];

  return (
    <section className="panel" style={{ marginTop: 20 }}>
      <div className="panel-heading">
        <div>
          <h2>แผนที่รถ {selectedTruck.id}</h2>
          <p>
            ตำแหน่งรถจำลอง · ปลายทาง: {selectedTruck.destination}
          </p>
        </div>

        <button
          className="text-button"
          onClick={() => setSelectedTruckId(null)}
        >
          ปิดแผนที่
        </button>
      </div>

      <div className="map-summary">
        <span>ระยะทางเหลือ: <strong>{selectedTruck.distanceKm} km</strong></span>
        <span>
          ETA: <strong>
            {selectedTruck.speedKmh > 0
              ? Math.ceil(
                  (selectedTruck.distanceKm / selectedTruck.speedKmh) * 60
                )
              : 0} นาที
          </strong>
        </span>
      </div>

      <MapContainer
        center={selectedTruck.position}
        zoom={12}
        scrollWheelZoom={true}
        className="truck-map"
        key={selectedTruck.id}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <CircleMarker
          center={selectedTruck.position}
          radius={9}
          pathOptions={{ color: "#2563eb", fillColor: "#3b82f6", fillOpacity: 1 }}
        >
          <Popup>
            รถ {selectedTruck.id}<br />
            {selectedTruck.city}
          </Popup>
        </CircleMarker>

        <CircleMarker
          center={facilityPosition}
          radius={9}
          pathOptions={{ color: "#dc2626", fillColor: "#ef4444", fillOpacity: 1 }}
        >
          <Popup>โรงเผาขยะตัวอย่าง</Popup>
        </CircleMarker>

        <Polyline
          positions={[selectedTruck.position, facilityPosition]}
          pathOptions={{ color: "#2563eb", weight: 5, dashArray: "8 8" }}
        />
      </MapContainer>
    </section>
  );
})()}
        <div className="insight-box" style={{ marginTop: 20 }}>
          <span className="insight-icon">✦</span>
          <div>
            <strong>วิธีคำนวณ ETA</strong>
            <p>
              เวลาถึงโดยประมาณ = ระยะทางที่เหลือ ÷ ความเร็วเฉลี่ย × 60
              นาที ตัวอย่างเช่น 18 km ÷ 30 km/h = 36 นาที
            </p>
            <p>
              ข้อมูลระยะทางและความเร็วเป็นค่าจำลองเพื่อทดสอบหน้าต้นแบบ
              ยังไม่ได้เชื่อม GPS แผนที่ หรือข้อมูลจราจรจริง
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
  const pageContent = {
    dashboard: renderDashboard,
    assessment: renderAssessment,
    optimization: renderOptimization,
    production: renderProduction,
    reports: renderReports,
    tracking: renderTracking,
    locationOptimization: renderLocationOptimization,
  };
  

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">W<span>2</span>E</div>
          <div>
            <strong>Waste2Energy</strong>
            <small>INTELLIGENCE</small>
          </div>
        </div>

        <p className="nav-caption">เมนูหลัก</p>
        <nav>
          {menuItems.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${activePage === item.id ? "active" : ""}`}
              onClick={() => {
                setActivePage(item.id);
                setNotice("");
              }}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <span className="status-dot" />
          Prototype Mode
          <small>ข้อมูลสำหรับสาธิต</small>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb">Waste Management <span>/</span> {menuItems.find((item) => item.id === activePage)?.label}</div>
          <div className="user-chip">
            <div className="user-avatar">W</div>
            <span>Demo User</span>
          </div>
        </header>

        <div className="page-content">
          {pageContent[activePage]()}
        </div>

        <footer className="app-footer">
          Waste2Energy Intelligence · Prototype · ข้อมูลจำลองเพื่อการทดลอง
        </footer>
      </main>
    </div>
  );
}

function MetricCard({ label, value, detail, icon, color }) {
  return (
    <div className="metric-card">
      <div className={`metric-icon ${color}`}>{icon}</div>
      <p>{label}</p>
      <strong>{value}</strong>
      <span>{detail}</span>
    </div>
  );
}

export default App;