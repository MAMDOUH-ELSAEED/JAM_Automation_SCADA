function sample(ms){const msg={};
const t = ms / 1000;
const temp = +(25 + 5 * Math.sin(t / 10)).toFixed(1);
msg.payload = {
  temperature: temp,
  pressure: +(5.2 + 0.3 * Math.sin(t / 7)).toFixed(2),
  weight: Math.round(1250 + 100 * Math.sin(t / 8)),
  motor: Math.sin(t / 5) > 0,
  alarm: Math.sin(t / 40) > 0.95 ? 7 : 0,
  online: true
};
return msg;
}