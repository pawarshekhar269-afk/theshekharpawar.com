export const projects = [
  {slug:"fashion-lifestyle", title:"Fashion & Lifestyle", tile:0, summary:"Collection launches, seasonal campaigns and brand storytelling for fashion and lifestyle audiences."},
  {slug:"healthcare", title:"Healthcare", tile:1, summary:"Patient education, local discovery and appointment enquiries for healthcare providers."},
  {slug:"ecommerce", title:"E-commerce", tile:2, summary:"Shopping campaigns, product discovery and remarketing across the path from first click to checkout."},
  {slug:"hospitality", title:"Hospitality", tile:3, summary:"Destination campaigns, seasonal offers and direct bookings for hotels and hospitality brands."},
  {slug:"entertainment", title:"Entertainment", tile:4, summary:"Audience building, release campaigns and ticket sales for entertainment and live events."},
  {slug:"technology-saas", title:"Technology & SaaS", tile:5, summary:"Product launches, trial sign-ups and demo requests for technology and software businesses."},
  {slug:"industrial-machinery", title:"Industrial & Machinery", tile:6, summary:"Product showcases, distributor outreach and qualified sales enquiries for industrial equipment."},
  {slug:"real-estate", title:"Real Estate", tile:7, summary:"Property launches, location-based advertising and site visit enquiries for real estate projects."}
];

export function projectHref(project,offline) {
  return (offline?"#portfolio/":"/portfolio/")+project.slug;
}
