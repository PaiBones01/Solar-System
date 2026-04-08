const canvas = document.getElementById("universe");
const ctx = canvas.getContext("2d");
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const centerX = canvas.width / 2;
const centerY = canvas.height / 2;

// Sol
const star = {
  x: centerX,
  y: centerY,
  radius: 50,
  color: "yellow"
};

// Planetas (valores iniciais, serão atualizados via API)
let planets = [
  { name:"Mercúrio", id:"199", radius: 4, distance: 70, speed: 0.04, color: "#aaa", moons: [] },
  { name:"Vênus", id:"299", radius: 7, distance: 110, speed: 0.03, color: "#f5deb3", moons: [] },
  { name:"Terra", id:"399", radius: 8, distance: 150, speed: 0.025, color: "#4fc3f7", moons: [
    {radius:3,distance:15,speed:0.08,color:"#fff"}
  ]},
  { name:"Marte", id:"499", radius: 6, distance: 200, speed: 0.02, color: "#ff7043", moons: [
    {radius:2,distance:10,speed:0.1,color:"#ddd"}
  ]},
  { name:"Júpiter", id:"599", radius: 20, distance: 300, speed: 0.01, color: "#d2b48c", moons: []},
  { name:"Saturno", id:"699", radius: 18, distance: 400, speed: 0.008, color: "#fdd835", moons: [], rings:true },
  { name:"Urano", id:"799", radius: 14, distance: 500, speed: 0.006, color: "#81d4fa", moons: [] },
  { name:"Netuno", id:"899", radius: 14, distance: 600, speed: 0.005, color: "#1565c0", moons: [] }
];

let angle = 0;

// Estrelas de fundo
const stars = Array.from({length:200}, () => ({
  x: Math.random() * canvas.width,
  y: Math.random() * canvas.height,
  radius: Math.random() * 1.5,
  alpha: Math.random()
}));

function drawBackgroundStars() {
  stars.forEach(star => {
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,255,255,${star.alpha})`;
    ctx.fill();
    star.alpha += (Math.random() - 0.5) * 0.05;
    star.alpha = Math.max(0, Math.min(1, star.alpha));
  });
}

function drawStar() {
  ctx.beginPath();
  ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
  ctx.fillStyle = star.color;
  ctx.shadowColor = "rgba(255,255,150,0.9)";
  ctx.shadowBlur = 80;
  ctx.fill();
}

function drawPlanet(planet, index) {
  const x = centerX + planet.distance * Math.cos(angle * planet.speed * 50 + index);
  const y = centerY + planet.distance * Math.sin(angle * planet.speed * 50 + index);

  // Órbita
  ctx.beginPath();
  ctx.arc(centerX, centerY, planet.distance, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255,255,255,0.05)";
  ctx.stroke();

  // Planeta
  ctx.beginPath();
  ctx.arc(x, y, planet.radius, 0, Math.PI * 2);
  ctx.fillStyle = planet.color;
  ctx.shadowColor = planet.color;
  ctx.shadowBlur = 25;
  ctx.fill();

  // Anéis de Saturno
  if (planet.rings) {
    ctx.beginPath();
    ctx.ellipse(x, y, planet.radius+12, planet.radius+6, 0, 0, Math.PI*2);
    ctx.strokeStyle = "rgba(200,200,150,0.6)";
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // Luas
  planet.moons.forEach((moon, i) => {
    const mx = x + moon.distance * Math.cos(angle * moon.speed * 50 + i);
    const my = y + moon.distance * Math.sin(angle * moon.speed * 50 + i);

    ctx.beginPath();
    ctx.arc(mx, my, moon.radius, 0, Math.PI * 2);
    ctx.fillStyle = moon.color;
    ctx.fill();
  });
}

function animate() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawBackgroundStars();
  drawStar();
  planets.forEach(drawPlanet);
  angle += 0.01;
  requestAnimationFrame(animate);
}

// Atualizar dados via NASA Horizons (proxy JSON)
async function updatePlanetsFromNASA() {
  try {
    for (let planet of planets) {
      const response = await fetch(`https://ssd-api.jpl.nasa.gov/horizons.api?format=json&COMMAND=${planet.id}&MAKE_EPHEM=YES&CENTER='500@0'&TABLE_TYPE='ELEMENTS'`);
      const data = await response.json();
      if (data && data.result) {
        // Exemplo: usar semi-eixo maior (a) em km
        const match = data.result.match(/a\s*=\s*([\d\.]+)/);
        if (match) {
          const semimajorAxis = parseFloat(match[1]); // em km
          planet.distance = semimajorAxis / 1e6; // escala para canvas
        }
      }
    }
  } catch (err) {
    console.error("Erro ao buscar dados da NASA:", err);
  }
}

animate();
updatePlanetsFromNASA();
