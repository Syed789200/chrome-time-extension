document.addEventListener('DOMContentLoaded', () => {
  function loadData() {
    chrome.runtime.sendMessage({ action: 'getTimeData' }, displayData);
  }

  function displayData(timeData) {
    const list = document.getElementById('time-list');
    list.innerHTML = '';
    Object.entries(timeData || {}).forEach(([site, data]) => {
      const li = document.createElement('li');
      li.textContent = `${data.title || site}: ${Math.floor((data.totalTime || 0) / 60000)} min`;
      list.appendChild(li);
    });
  }

  loadData();

  document.getElementById('export').addEventListener('click', () => {
    chrome.runtime.sendMessage({ action: 'getTimeData' }, (timeData) => {
      navigator.clipboard.writeText(JSON.stringify(timeData, null, 2));
      alert('Data copied!');
    });
  });

  document.getElementById('weekly-report').addEventListener('click', () => {
    chrome.runtime.sendMessage({ action: 'getTimeData' }, (timeData) => {
      const now = Date.now();
      const weekAgo = now - 7 * 24 * 60 * 60 * 1000;
      const weeklyTotal = Object.values(timeData || {}).reduce((sum, data) => {
        return sum + ((data.lastVisit > weekAgo ? (data.totalTime || 0) : 0) / 60000);
      }, 0);
      
      const reportDiv = document.getElementById('report');
      reportDiv.innerHTML = `<h3>Weekly Total: ${weeklyTotal.toFixed(1)} min</h3>`;
      reportDiv.style.display = 'block';
    });
  });
});
