
async function getOldTimings() {
  const timings = await window.electronAPI.giveTimings();
  for (const key in timings) {
    const element = timings[key];
    document.querySelector(`input[data-prayer="${key.slice(0, -4)}"]`).value = element;
  }
}
let data = {};

document.getElementById('setAllTimes').addEventListener('click', () => {
  const timeInputs = document.querySelectorAll('.prayer-time');
  for (const e of timeInputs) {
    const time = e.value;
    const prayer = e.dataset.prayer + "Time";
    data[prayer] = time;
  }
  if (data) {
    console.log(data);
    window.electronAPI.scheduleShutdown({ data });
  }
  alert("All scheduled shutdowns have been set.");
});

window.electronAPI.onPopup((msg) => {
  console.log("Received popup message:", msg);
  if (Notification.permission === 'granted') {
    new Notification('🕌 Prayer Reminder', {
      body: msg,
      silent: false,
    });
  } else {
    Notification.requestPermission().then(permission => {
      if (permission === 'granted') {
        new Notification('🕌 Prayer Reminder', { body: msg });
      }
    });
  }
});

getOldTimings();