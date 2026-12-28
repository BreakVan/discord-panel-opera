chrome.action.onClicked.addListener(() => {
  chrome.windows.create({url: 'https://discord.com/channels/@me', type: 'popup', width: 960, height: 800});
});
