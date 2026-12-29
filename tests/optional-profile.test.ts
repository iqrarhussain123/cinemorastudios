import {test} from "node:test";
import assert from "node:assert/strict";
import {parseContact,profileLink} from "../lib/podcast-distribution/application";
test("Optional profiles and short links",()=>{
 const contact={name:"Taylor",email:"hi@example.org"};
 assert.equal(parseContact(contact)?.socialUrl,"");
 assert.equal(profileLink("@studio.team"),"https://www.instagram.com/studio.team/");
 assert.equal(profileLink("linkedin.com/in/taylor?utm_source=feed"),"https://linkedin.com/in/taylor");
 assert.equal(profileLink("instagram.com/founder/"),"https://instagram.com/founder/");
 for(const v of ["javascript:alert(1)","https://linkedin.com.example.org/in/example","https://www.cinemorastudios.agency/podcast-distribution/apply"])assert.equal(profileLink(v),null);
});
