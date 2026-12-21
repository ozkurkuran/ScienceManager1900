import { facilities, facilityFields } from "./routes";

// Stable catalogue numbers. Years denote in-game market access, not invention dates.
const series = {
  850: [
    "1900 mechCalc Çarklı aritmometre|Geared arithmometer",
    "1915 card Kart tasnif makinesi|Card sorter",
    "1935 mechCalc Motorlu hesap makinesi|Motor calculator",
    "1968 calc Programlanabilir masa hesaplayıcısı|Programmable desktop calculator",
    "1985 pc İstatistik terminali|Statistics terminal",
  ],
  851: [
    "1910 blocks Kamlı kontrol düzeneği|Cam controller",
    "1935 wires Röleli kontrol panosu|Relay control panel",
    "1955 meter Servo izleme tezgâhı|Servo tracking bench",
    "1975 robot Programlanabilir manipülatör|Programmable manipulator",
    "1988 robot Görü destekli montaj kolu|Vision-guided assembly arm",
    "2005 robot Gezgin robot platformu|Mobile robotics platform",
    "2018 robot Kuvvet duyarlı işbirlikçi kol|Force-sensing collaborative arm",
  ],
  852: [
    "1900 meter Hassas köprü galvanometresi|Precision bridge galvanometer",
    "1915 wires Röle zamanlama ölçeri|Relay timing meter",
    "1928 scope Lambalı dalga analizörü|Vacuum tube wave analyzer",
    "1945 scope Darbe osilografı|Pulse oscillograph",
    "1958 scope Çift izli osiloskop|Dual-trace oscilloscope",
    "1975 rack Sayısal mantık analizörü|Digital logic analyzer",
    "1988 scope Bellekli darbe analizörü|Storage pulse analyzer",
    "1998 scope Karma sinyal osiloskobu|Mixed-signal oscilloscope",
    "2010 rack Gerçek zamanlı spektrum kaydedici|Real-time spectrum recorder",
    "2020 scope Çok kanallı sinyal örnekleyici|Multichannel signal sampler",
  ],
  853: [
    "1947 rack Lambalı sayısal hesaplayıcı|Vacuum tube digital computer",
    "1952 rack Manyetik tamburlu bilgisayar|Magnetic drum computer",
    "1959 rack Transistörlü bilimsel bilgisayar|Transistor scientific computer",
    "1965 rack Zaman paylaşımlı ana bilgisayar|Time-sharing mainframe",
    "1971 pc Laboratuvar mini bilgisayarı|Laboratory minicomputer",
    "1977 rack Vektör işlem dizisi|Vector processor array",
    "1983 pc Mühendislik iş istasyonu|Engineering workstation",
    "1989 pc Paralel çıkarım istasyonu|Parallel inference workstation",
    "1995 rack Beowulf hesaplama kümesi|Beowulf compute cluster",
    "2001 rack Dağıtık veri sunucusu|Distributed data server",
    "2007 rack Genel amaçlı GPU düğümü|General-purpose GPU node",
    "2012 rack Çoklu GPU eğitim düğümü|Multi-GPU training node",
    "2016 rack Tensör çıkarım kartı|Tensor inference board",
    "2018 rack Karma hassasiyetli eğitim sunucusu|Mixed-precision training server",
    "2020 rack Yüksek bant genişlikli hızlandırıcı|High-bandwidth accelerator",
    "2022 rack Çok düğümlü yapay zekâ kümesi|Multi-node AI cluster",
  ],
  854: [
    "1900 telescope Fotoğrafik astrograf|Photographic astrograph",
    "1915 telescope Yarık tayfçekeri|Slit spectrograph",
    "1935 mirror Schmidt kamerası|Schmidt camera",
    "1955 tube Fotoçoğaltıcılı ışıkölçer|Photomultiplier photometer",
    "1970 telescope Kızılötesi gözlem düzeneği|Infrared observing system",
    "1985 ccd Soğutmalı CCD tayfçekeri|Cooled CCD spectrograph",
    "1995 mirror Uyarlanabilir optik düzeneği|Adaptive optics bench",
    "2005 ccd Geniş alan mozaik kamerası|Wide-field mosaic camera",
    "2018 telescope Çok nesneli fiber tayfçekeri|Multi-object fiber spectrograph",
  ],
  855: [
    "1900 wires Kıvılcımlı telgraf alıcısı|Spark telegraph receiver",
    "1925 tube Süperheterodin ölçüm alıcısı|Superheterodyne test receiver",
    "1945 dish Mikrodalga çanağı|Microwave dish",
    "1965 dish Faz eşlemeli anten çifti|Phase-matched antenna pair",
    "1985 dish Sayısal radyo korelatörü|Digital radio correlator",
    "2000 rack Yazılım tanımlı alıcı|Software-defined receiver",
    "2015 dish Sayısal hüzme oluşturucu|Digital beamformer",
  ],
  856: [
    "1900 meter Dirençli yük bankası|Resistive load bank",
    "1925 meter Elektrodinamik güçölçer|Electrodynamic power meter",
    "1955 wires Yalıtım darbe üreteci|Insulation impulse generator",
    "1975 meter Elektronik yük bankası|Electronic load bank",
    "1995 rack Programlanabilir güç kaynağı|Programmable power supply",
    "2015 rack Çift yönlü güç analizörü|Bidirectional power analyzer",
  ],
  857: [
    "1946 probe Kristal kontak ölçüm tablası|Crystal contact probe station",
    "1962 litho Temaslı maske hizalayıcı|Contact mask aligner",
    "1975 litho İyon ekim düzeneği|Ion implanter",
    "1988 litho Adımlı pozlama sistemi|Wafer stepper",
    "2000 litho Derin morötesi tarayıcı|Deep UV scanner",
    "2020 litho Aşırı morötesi tarayıcı|Extreme UV scanner",
  ],
  858: [
    "1903 tube Kapiler viskozimetre|Capillary viscometer",
    "1920 probe Mikrosertlik düzeneği|Microhardness bench",
    "1935 diffraction Toz kırınım kamerası|Powder diffraction camera",
    "1955 column Gaz adsorpsiyon ölçeri|Gas adsorption analyzer",
    "1975 probe Elektron mikroprobu|Electron microprobe",
    "1995 laser Raman haritalama sistemi|Raman mapping system",
    "2015 autolab Otomatik numune tarayıcı|Automated sample scanner",
  ],
  859: [
    "1900 seismo Mekanik yer hareketi kaydedici|Mechanical ground motion recorder",
    "1915 meter Taşınabilir manyetik ölçer|Portable magnetic survey meter",
    "1935 seismo Sismik yansıma kaydedicisi|Seismic reflection recorder",
    "1950 gravimeter Arazi gravimetresi|Field gravimeter",
    "1965 buoy Okyanus ölçüm şamandırası|Ocean monitoring buoy",
    "1975 ccd Çok bantlı arazi tarayıcısı|Multispectral land scanner",
    "1995 dish Jeodezik uydu alıcısı|Geodetic satellite receiver",
    "2010 laser Havadan lazer haritalayıcı|Airborne laser mapper",
  ],
  860: [
    "1900 blocks Hidrolik çekme tezgâhı|Hydraulic tensile bench",
    "1925 clamp Döner yorulma makinesi|Rotating fatigue tester",
    "1955 meter Gerinim ölçüm köprüsü|Strain gauge bridge",
    "1975 clamp Servo hidrolik yükleyici|Servohydraulic load frame",
    "2000 eyeCam Sayısal şekil değiştirme kamerası|Digital deformation camera",
  ],
  861: [
    "1900 tube Termoçift kayıt düzeneği|Thermocouple recorder",
    "1925 tube Kontrollü atmosfer fırını|Controlled atmosphere furnace",
    "1955 cycler Isıl şok kabini|Thermal shock chamber",
    "1975 cycler Diferansiyel taramalı kalorimetre|Differential scanning calorimeter",
    "2000 cycler Programlanabilir iklim kabini|Programmable climate chamber",
  ],
  862: [
    "1905 tunnel Açık devre deney kanalı|Open-circuit flow channel",
    "1940 tunnel Basınçlı rüzgâr tüneli|Pressurized wind tunnel",
    "1995 laser Parçacık görüntülemeli hızölçer|Particle image velocimeter",
  ],
  863: [
    "1988 printer Lazer sinterleme tablası|Laser sintering bed",
    "1995 printer Filament yığma sistemi|Filament deposition system",
    "2005 printer Elektron demetiyle ergitme sistemi|Electron beam melting system",
  ],
  864: [
    "1922 diffraction Kristal döndürme kamerası|Rotating crystal camera",
    "1965 probe Taramalı elektron görüntüleyici|Scanning electron imager",
    "1990 probe Atomik kuvvet tarayıcısı|Atomic force scanner",
  ],
};
export const generations = new Map<
  number,
  {
    base: number;
    since: number;
    shape: string;
    name: string;
    sigma: number;
    cost: number;
    capacity: number;
  }
>();
export const modelsByBase = new Map<number, number[]>();
for (const f of facilities) {
  const rows = series[f.model as keyof typeof series];
  const ids = [f.model];
  modelsByBase.set(f.model, ids);
  rows.forEach((line, i) => {
    const [date, shape, ...words] = line.split(" ");
    const model = 10000 + (f.model - 850) * 100 + i;
    ids.push(model);
    generations.set(model, {
      base: f.model,
      since: +date,
      shape,
      name: words.join(" "),
      sigma: +(f.sigma * (0.94 - (0.48 * (i + 1)) / rows.length)).toFixed(3),
      cost:
        Math.round((f.price * (0.75 + (0.75 * (i + 1)) / rows.length)) / 100) *
        100,
      capacity: 1 + Math.floor((+date - 1900) / 20),
    });
  });
}
export const baseModel = (model: number) =>
  generations.get(model)?.base ?? model;
export const techFields = (model: number) =>
  facilityFields(generations.get(model)?.base ?? model);
