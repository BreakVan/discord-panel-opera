// Signal only to the extension panel. No access to messages or account data.
if (window.parent !== window && location.ancestorOrigins[0] === chrome.runtime.getURL('').slice(0,-1)) {
  chrome.runtime.sendMessage({type:'panel-document-ready'}).catch(() => {});
}
