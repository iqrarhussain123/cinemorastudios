type ServiceInfo = {
  path:string;
  name:string;
  description:string;
  price:number;
  faq:ReadonlyArray<readonly [string,string]>;
};
export function ServiceSchema({path,name,description,price,faq}:ServiceInfo){
  const origin="https://www.cinemorastudios.agency";
  const url=origin+path;
  const graph={
    "@context":"https://schema.org",
    "@graph":[
      {"@type":"Service","@id":url+"#service",url,name,description,serviceType:name,areaServed:"Worldwide",
        provider:{"@id":origin+"/#business"},
        offers:{"@type":"Offer",name:"Standard monthly service",url,price,priceCurrency:"USD",priceSpecification:{"@type":"UnitPriceSpecification",price,priceCurrency:"USD",unitText:"month"}}},
      {"@type":"BreadcrumbList","@id":url+"#breadcrumbs",itemListElement:[
        {"@type":"ListItem",position:1,name:"Cinemora Studios",item:origin+"/"},
        {"@type":"ListItem",position:2,name,item:url}]},
      {"@type":"FAQPage","@id":url+"#faq",about:{"@id":url+"#service"},mainEntity:faq.map(([question,answer])=>({"@type":"Question",name:question,acceptedAnswer:{"@type":"Answer",text:answer}}))}
    ]
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(graph).replace(/</g,"\\u003c")}} />;
}
