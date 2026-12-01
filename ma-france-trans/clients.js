'use strict';

// Source: customer-reference workbook supplied by the MA France Trans team, 1 Dec 2026.
const formerClients = [
  ["Azura groupe", "azura-groupe.jpeg"],
  ["ALONSO", "alonso.jpeg"],
  ["AFRICAN GREEN MOROCCO", "african-green-morocco.png"],
  ["JCL-LOGISTICA LDA", "jcl-logistica-lda.png"],
  ["TLS CARGO", "tls-cargo.png"],
  ["ROUND TRIP LOGISTICS", "round-trip-logistics.png"],
  ["SAFI EURO TRANS SARL", "safi-euro-trans-sarl.png"],
  ["Bio & Eco Solutions", "bio-eco-solutions.png"],
  ["HAVAL TRANS", "haval-trans.png"],
  ["IDYAS SHIPPING", "idyas-shipping.png"],
  ["Atlantic blue berries maroc", "atlantic-blue-berries-maroc.png"],
  ["SUN NATURE SARLAU", "sun-nature-sarlau.png"],
  ["MAGHREB TRANSPORT SERVICE MADRID S.L.", "maghreb-transport-service-madrid-s-l.png"]
];

function clientLogoList(imageDirectory) {
  const items = formerClients.map(([name, file]) => {
    const label = name.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
    return `<li><span class="client-logo-frame"><img src="${imageDirectory}/${file}" alt="" decoding="async"></span><bdi>${label}</bdi></li>`;
  });
  return `<ul class="client-logos">${items.join('')}</ul>`;
}
