import { observeSite } from "../lib/insights/observe";
import { choose, consent, onChoice } from "../lib/insights/client";
const root = document.querySelector("#consent");
let stop;
function update() {
  stop?.();
  root.replaceChildren();
  if (consent()) stop = observeSite(location.pathname);
  if (consent() === null) {
    root.innerHTML =
      '<aside class="measurement-prompt" data-private><p>May we count visits, clicks and video views by country, browser language and device? If you book, we’ll include your source. <a href="/privacy-policy">Privacy & settings</a></p><div><button>No thanks</button><button>Allow analytics</button></div></aside>';
    root
      .querySelectorAll("button")
      .forEach((b, i) => (b.onclick = () => choose(i === 1)));
  }
}
onChoice(update);
update();
