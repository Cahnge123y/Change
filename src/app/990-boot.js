/* boot */
S=demoState();render();setTimeout(()=>{loadWeather();refreshLive()},1500);setInterval(()=>{loadWeather();refreshLive()},15*60000);setSync(false,"Lädt…");initStore().then(()=>{shopSync();setTimeout(maybeWelcome,250)});
setInterval(()=>{if(tab==="heute"&&!sheetOpen&&!(document.activeElement&&document.activeElement.closest&&document.activeElement.closest("form")))render()},60000);
})();
