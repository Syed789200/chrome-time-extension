// Background service worker for time tracking with DEBUG LOGS + manual backend sync
let timeData = {};
let currentTabId = null;
let startTime = 0;

chrome.runtime.onInstalled.addListener(() => {
  console.log('🕐 Extension installed/reloaded');
  chrome.storage.local.set({ timeData: {} });
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url && tab.active) {
    const hostname = new URL(tab.url).hostname;
    console.log('📄 Tab updated:', hostname, tab.title);
    startNewSession(hostname, tab.title, Date.now());
  }
});

chrome.tabs.onActivated.addListener((activeInfo) => {
  chrome.tabs.get(activeInfo.tabId, (tab) => {
    if (tab.url) {
      const hostname = new URL(tab.url).hostname;
      console.log('🎯 Tab activated:', hostname, tab.title);
      startNewSession(hostname, tab.title, Date.now());
      
      // User-requested manual backend sync (timeSpent: 60000ms = 1min)
      const currentSite = hostname;
      fetch(`http://localhost:3000/api/time/${currentSite}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          title: tab.title,
          totalTime: 60000,  // Map timeSpent to totalTime for backend
          lastVisit: Date.now()
        })
      })
      .then((response) => console.log("✅ Backend sync OK for", currentSite, response.status))
      .catch(err => console.error("❌ Backend error for", currentSite, err));
    }
  });
});

function startNewSession(hostname, title, now) {
  currentTabId = chrome.tabs.query({active: true, currentWindow: true})[0]?.id;
  startTime = now;
  chrome.alarms.clear('trackTime');
  chrome.alarms.create('trackTime', {periodInMinutes: 0.5}); // Every 30s
  console.log('⏱️ Started session for', hostname, 'at', new Date(now).toLocaleTimeString());
}

chrome.alarms.onAlarm.addListener((alarm) => {
  console.log('🔔 Alarm fired:', alarm.name);
  if (alarm.name === 'trackTime' && currentTabId) {
    chrome.tabs.get(currentTabId, async (tab) => {
      if (tab.url) {
        const hostname = new URL(tab.url).hostname;
        const now = Date.now();
        const delta = now - startTime;
        console.log('🔄 Tracking', hostname, 'delta:', Math.round(delta/1000), 's');
        
        await chrome.storage.local.get(['timeData'], async (result) => {
          timeData = result.timeData || {};
          if (!timeData[hostname]) {
            timeData[hostname] = { title: tab.title, totalTime: 0, lastVisit: now, sessions: [] };
          }
          timeData[hostname].totalTime += delta;
          timeData[hostname].lastVisit = now;
          timeData[hostname].sessions.push({start: startTime, duration: delta});
          
          chrome.storage.local.set({ timeData });
          
          // Dynamic sync
          try {
            const response = await fetch(`http://localhost:3000/api/time/${hostname}`, {
              method: 'POST',
              headers: {'Content-Type': 'application/json'},
              body: JSON.stringify({
                title: tab.title,
                totalTime: timeData[hostname].totalTime,
                lastVisit: now
              })
            });
            console.log('✅ Dynamic Backend sync OK for', hostname, response.status);
          } catch (e) {
            console.error('❌ Dynamic Backend sync failed for', hostname, ':', e);
          }
          
          startTime = now;
        });
      }
    });
  }
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getTimeData') {
    chrome.storage.local.get(['timeData'], (result) => {
      sendResponse(result.timeData || {});
    });
    return true;
  }
});

