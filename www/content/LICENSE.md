# AuthStack License

Copyright © 2026 Codesense LLC

License inquiries: license@authstack.id

---

## Choosing Your License

AuthStack is available under three license tiers: a free Community License for individuals and qualifying organizations, a Professional License for mid-size commercial use, and an Enterprise License for larger organizations. All license tiers receive the complete auth feature set — OAuth, OIDC, SAML, magic link, and passkeys are available at every tier. Licensing determines the terms of use, not the auth protocols available. The admin area built into the Software is included at every tier, including Community. Management surface add-ons (SCIM provisioning, the Admin Portal for self-service identity provider setup by your customers' IT administrators, and SIEM streaming) are available at the Enterprise tier.

### Definitions

"Production environment" means any environment in which the Software processes real user data or supports live business operations, including staging environments accessible by end users.

"Production App" means a distinct, independently operated application or automated workflow that uses the Software in a production environment, where "independently operated" means it serves a separate and identifiable purpose, user base, or business function. For the avoidance of doubt: multiple delivery channels (web, mobile, desktop, API) of the same application serving the same purpose and user base constitute a single Production App; all internal business tooling of an organization where the organization's own personnel are the sole end users constitutes a single Production App regardless of the number of internal tools or services involved; a service or component that operates exclusively as part of a larger application and has no independent production deployment is not a separate Production App.

### Permitted Use

The Software is licensed for use in Production Apps that authenticate the licensee's own end users. The Software may not be used to build or operate an authentication service, identity platform, or similar product whose purpose is to provide authentication infrastructure to third-party applications or organizations for their own end-user sign-in. The intended use pattern is: the licensee's application uses the Software to authenticate its own users. Using the Software as the underlying infrastructure for a product that other developers or organizations plug into to authenticate their users is outside the scope of all license tiers.

### Equal Features Across All Tiers

Every user of AuthStack, regardless of license tier, has access to the same library, the same protocol implementations (OAuth, OIDC, SAML, magic link, passkeys), and the same security defaults. Licensing determines the terms of use and access to management surface add-ons, not the auth protocols available.

### Transitive Dependency

If AuthStack is pulled in as an indirect dependency of another library or framework rather than used directly in your project, the Community License terms apply automatically with respect to revenue thresholds — no upgrade to a Professional or Enterprise License is required solely on account of the indirect dependency.

The author of the wrapping library or framework is responsible for obtaining a valid license key; end users of that library or framework are not required to obtain a separate AuthStack license key for their indirect use.

This exemption does not apply if the dependency was introduced, created, or controlled by the licensee's organization for the purpose of circumventing license requirements.

### Individuals and Open-Source Projects

Personal use and open-source projects whose source code is publicly available under an OSI-approved license qualify for the Community License at no cost.

### Non-Profit Organizations

Legally recognized non-profit organizations (including 501(c)(3) entities in the United States and equivalent status in other jurisdictions) qualify for the Community License regardless of operating budget.

### Small Businesses

Companies and organizations whose total annual gross revenue did not exceed **1,000,000 USD** in the most recent 12-month fiscal year qualify for the Community License at no cost, including for commercial products and services.

Organizations whose revenue crosses the 1,000,000 USD threshold have a **90-day grace period** following the close of their fiscal year to obtain a Professional or Enterprise license. During this grace period, continued use is permitted.

### Mid-Size Businesses

Companies and organizations whose total annual gross revenue exceeded **1,000,000 USD** but did not exceed **10,000,000 USD** in the most recent 12-month fiscal year must obtain a Professional License for each Production App in which they use the Software.

### Larger Businesses

Companies and organizations whose total annual gross revenue exceeded **10,000,000 USD** in the most recent 12-month fiscal year must obtain an Enterprise License for each Production App in which they use the Software.

Organizations whose revenue crosses the 10,000,000 USD threshold have a **90-day grace period** following the close of their fiscal year to obtain an Enterprise license. During this grace period, continued use under a Professional License is permitted. The licensee remains subject to the terms of their existing Professional License and does not gain Enterprise rights until an Enterprise License is obtained.

### Supporting AuthStack

Paid licenses directly fund the continued development, maintenance, and improvement of AuthStack. If your organization has grown beyond the Community threshold, purchasing a license is the most direct way to ensure AuthStack continues to exist and improve.

---

## Unregistered Use

Use of the Software without a valid license key ("Unregistered Use") is permitted solely for evaluation and local testing. It does not constitute a license for use in a production environment, commercial deployment, or distribution.

Unregistered Use is limited to a single active authentication provider. Social OAuth and magic link providers are available for evaluation; only one may be active at a time. OIDC, SAML, and passkey providers require a valid license key.

Unregistered Use is subject to the following attribution requirements. These requirements may not be suppressed, removed, or obscured:

**1. Response header.** Every HTTP response from an auth endpoint shall include the following header:
```
X-AuthStack: unregistered
```
The `Access-Control-Expose-Headers` response header shall include `X-AuthStack` so that browser-based clients may read it. The Software sets both headers automatically; neither may be removed or overridden by the application. Upon obtaining a valid license key, the header value changes to `ok`; an expired key produces `expired`.

**2. UI attribution.** Where the frontend Software (`authstack-ui`) is in use, components shall render a visible "Powered by authstack.id" attribution notice, styled as specified in the Software documentation. This notice may not be hidden, removed, or obscured by the application's CSS or JavaScript.

These requirements are lifted in full upon obtaining a valid license key. Community keys are available at no cost at codesense.dev/authstack.

---

## AuthStack Community License

*Applies to: individuals, open-source projects, non-profit organizations, and companies with annual gross revenue under 1,000,000 USD.*

Permission is hereby granted, free of charge, to any person or qualifying organization obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. Any redistribution of the Software must be made under the terms of this Community License and may not be sublicensed under different terms.

### License Key

A license key issued under this license may be used by you, your employees, and contractors working on your behalf on your projects. You may not share, distribute, or otherwise make your license key available to individuals or organizations outside your own. Any person or organization outside your own that wishes to use AuthStack must obtain their own license key at codesense.dev/authstack.

All modifications to the Software made by the licensee remain the intellectual property of the licensee. Codesense LLC claims no ownership over modifications unless they are voluntarily submitted as contributions to the AuthStack project under a separate Contributor License Agreement.

If your organization's annual gross revenue exceeds 1,000,000 USD, your rights under this Community License to use the Software in commercial Production Apps are automatically terminated upon expiration of the 90-day grace period described above, and you must obtain a Professional or Enterprise license for each such Production App. Use under this Community License by individuals, open-source projects, and non-profit organizations is not subject to revenue thresholds and is unaffected by this provision.

### License Key Expiration

This Community License runs for a term of one year, and license keys issued under it are valid until 7 days after the end of the term in which they are issued. The term may be renewed from the portal at no cost provided the licensee continues to qualify under this Community License. After each renewal, new keys are generated from the portal and deployed in place of the previous ones. Use of an expired key is treated as Unregistered Use — all attribution requirements described above apply.

### Governing Law

This license is governed by and construed in accordance with the laws of the State of Texas, United States, without regard to its conflict of law provisions.

### Disclaimer of Warranty

THE SOFTWARE IS PROVIDED "AS IS," WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND NONINFRINGEMENT. IN NO EVENT SHALL CODESENSE LLC OR ITS CONTRIBUTORS BE LIABLE FOR ANY CLAIM, DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES, OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF, OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE. IN NO EVENT SHALL CODESENSE LLC'S TOTAL CUMULATIVE LIABILITY TO ANY PARTY EXCEED THE GREATER OF (A) THE FEES PAID BY THAT PARTY TO CODESENSE LLC IN THE TWELVE MONTHS PRECEDING THE CLAIM, OR (B) ONE HUNDRED US DOLLARS (USD 100).

---

## AuthStack Professional License

*Minimum required for companies and organizations with annual gross revenue exceeding 1,000,000 USD and not exceeding 10,000,000 USD.*

### Conduct

Licensees agree not to make false statements of fact about AuthStack, Codesense LLC, or its contributors that are intended to cause material harm to the reputation of the project or the company. This clause does not restrict good-faith criticism, bug reports, public discussion of software deficiencies, or reviews based on the licensee's genuine experience.

License rights may not be rented, leased, or transferred to any third party. A license key issued under this license may be used by the licensee's employees and contractors working on the licensee's behalf; the licensee may not share or distribute a license key to individuals or organizations outside their own, who must obtain their own license key.

### License Grant

Subject to payment of the applicable license fee per Production App, Codesense LLC grants the licensee a non-exclusive, worldwide, royalty-free license to use the Software within a single licensed Production App:

- Use, copy, modify, and integrate the Software into the licensed Production App
- Deploy the Software across any number of servers, environments, and infrastructure serving that Production App
- Distribute the Software as a component of the licensed Production App

A separate license is required for each additional Production App in which the licensee uses the Software in a production environment. Development, staging, and test environments that exist solely to support a licensed Production App are covered under the same license as that Production App and do not require separate licenses.

**Tier compliance.** Licensee is responsible for ensuring their use of the Software complies with the applicable license tier at all times. If the licensee's annual gross revenue crosses 10,000,000 USD, the licensee must obtain an Enterprise License for each affected Production App within 90 days of the close of the fiscal year in which the threshold was crossed. Use of a Professional License key while qualifying for the Enterprise tier is a material breach of this Agreement.

### License Fees and Evaluation

A license fee is required per Production App for use of the Software in a production environment (as defined above). Evaluation and testing in non-production environments is permitted without a license for a period not exceeding 30 days.

Upon payment, the licensee receives a license for the term of the subscription, covering every version of AuthStack, and every update, new feature, and security patch, released while the subscription is active. The license does not continue after the subscription ends, and it grants no perpetual right to any version.

License keys issued under this license are valid until 30 days after the end of the subscription term in which they are issued. The subscription renews automatically upon annual payment; after each renewal, new keys are generated from the portal and deployed in place of the previous ones. An expired key reverts to Unregistered Use behavior — all attribution requirements described in the Unregistered Use section above apply. A valid key is required to exercise the license grant in any production environment.

**Active subscription required.** The license grant is contingent on an active subscription in good standing. A subscription renewed within 30 days after its term ends is treated as never having lapsed, including for use during those 30 days. Otherwise, a technically valid key does not authorize use of the Software after the subscription has expired or been cancelled. Use of any key following subscription lapse — including keys that remain technically valid — constitutes unauthorized use and a material breach of this Agreement.

### Support

Professional License holders receive email support from Codesense LLC with a target response time of 3 business days for standard inquiries. Support terms are further detailed at codesense.dev/authstack/support.

### Audit

Codesense LLC may, upon 30 days' written notice and no more than once per calendar year, request a written certification from the licensee confirming their applicable license tier and annual gross revenue for the most recent fiscal year. The licensee agrees to provide such certification within 15 business days of the request.

### Ownership and Modifications

Codesense LLC retains all ownership, copyright, and intellectual property rights in the Software at all times. This license grants rights to use the Software; it does not transfer ownership of any kind.

All modifications to the Software made by the licensee remain the intellectual property of the licensee. Codesense LLC claims no ownership over licensee modifications unless they are voluntarily submitted as contributions to the AuthStack project under a separate Contributor License Agreement.

### Copyright

All copies, modifications, and distributions of the Software must retain the original copyright notice. Licensees may not remove, alter, or obscure any copyright, trademark, or attribution notices included in the Software.

### Data and Privacy

Codesense LLC does not collect, process, or retain any data that the licensee processes through the Software. All data processed by AuthStack remains solely within the licensee's infrastructure. For more information, see the Codesense LLC Privacy Policy at codesense.dev/privacy.

### Export Compliance

The Software may be subject to export control laws and regulations, including the U.S. Export Administration Regulations (EAR) and sanctions programs administered by OFAC. The licensee is solely responsible for complying with all applicable export control and sanctions laws in connection with the licensee's use of the Software.

### Disclaimer of Warranty

THIS SOFTWARE IS PROVIDED "AS IS," WITHOUT A WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND NONINFRINGEMENT. IN NO EVENT SHALL CODESENSE LLC OR ITS CONTRIBUTORS BE LIABLE FOR ANY CLAIM, DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES, OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF, OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE. IN NO EVENT SHALL CODESENSE LLC'S TOTAL CUMULATIVE LIABILITY TO ANY PARTY EXCEED THE GREATER OF (A) THE FEES PAID BY THAT PARTY TO CODESENSE LLC IN THE TWELVE MONTHS PRECEDING THE CLAIM, OR (B) ONE HUNDRED US DOLLARS (USD 100).

### Governing Law and Dispute Resolution

This license is governed by and construed in accordance with the laws of the State of Texas, United States, without regard to its conflict of law provisions.

Any dispute arising out of or relating to this license or the Software shall be resolved by binding arbitration administered by the American Arbitration Association under its Commercial Arbitration Rules. The arbitration shall take place in Plano, Texas. Judgment on the award rendered by the arbitrator may be entered in any court of competent jurisdiction.

Notwithstanding the foregoing, either party may seek injunctive or other equitable relief in any court of competent jurisdiction to prevent the actual or threatened infringement, misappropriation, or violation of a party's intellectual property rights.

---

## AuthStack Enterprise License

*Required for companies and organizations with annual gross revenue exceeding 10,000,000 USD. Available to any organization that prefers Enterprise license terms.*

### Conduct

Licensees agree not to make false statements of fact about AuthStack, Codesense LLC, or its contributors that are intended to cause material harm to the reputation of the project or the company. This clause does not restrict good-faith criticism, bug reports, public discussion of software deficiencies, or reviews based on the licensee's genuine experience.

License rights may not be rented, leased, or transferred to any third party. A license key issued under this license may be used by the licensee's employees, contractors, and personnel of Controlled Entities (as defined in the License Grant below) working on Production Apps licensed by the licensee. The licensee may not share or distribute a license key for use in Production Apps not licensed by the licensee; any Production App operated independently by a Controlled Entity requires its own license obtained by that entity.

### License Grant

Subject to payment of the applicable license fee per Production App, Codesense LLC grants the licensee a non-exclusive, worldwide, royalty-free license for an unlimited number of developers within the licensee's organization to use the Software within a single licensed Production App:

- Use, copy, modify, and integrate the Software into the licensed Production App
- Deploy the Software across any number of servers, environments, and infrastructure serving that Production App
- Distribute the Software as a component of the licensed Production App

A separate license is required for each additional Production App in which the licensee uses the Software in a production environment. Development, staging, and test environments that exist solely to support a licensed Production App are covered under the same license as that Production App and do not require separate licenses.

**Controlled Entities.** "Controlled Entities" means wholly owned subsidiaries and entities in which the licensee holds more than 50% ownership or voting control. Personnel of Controlled Entities may use license keys issued under this license solely for Production Apps licensed by the licensee. This does not extend the license to Production Apps operated independently by a Controlled Entity; each such Production App requires its own license obtained by the Controlled Entity at the tier applicable to that entity's annual gross revenue.

**Tier compliance.** Licensee is responsible for ensuring their use of the Software complies with the applicable license tier at all times. Each Controlled Entity using the Software must qualify for the tier under which they operate. If a Controlled Entity's annual gross revenue would independently qualify that entity for a different tier, that entity must obtain its own license at the applicable tier for any Production App it independently operates.

### License Fees and Evaluation

A license fee is required per Production App for use of the Software in a production environment (as defined above). Evaluation and testing in non-production environments is permitted without a license for a period not exceeding 30 days.

Upon payment, the licensee receives a license for the term of the subscription, covering every version of AuthStack, and every update, new feature, and security patch, released while the subscription is active. The license does not continue after the subscription ends, and it grants no perpetual right to any version, whatever keys remain technically valid.

**License keys.** License keys issued under this license are locked to the major version of AuthStack current at the time of generation and carry no date expiry. While the subscription is active and in good standing, the licensee may generate new keys for the current major version from the portal at any time. When a new major version of AuthStack is released, a new key must be generated from the portal to use that version; keys generated for a prior major version continue to function with that version only. The right to generate new keys requires an active subscription; key generation rights terminate upon subscription lapse.

**Active subscription required.** The license grant is contingent on an active subscription in good standing. A subscription renewed within 60 days after its term ends is treated as never having lapsed, including for use during those 60 days. Otherwise, a technically valid key does not authorize use of the Software after the subscription has expired or been cancelled. Use of any key following subscription lapse — including keys that carry no date expiry and remain technically valid — constitutes unauthorized use and a material breach of this Agreement.

### Support

Enterprise License holders receive priority support from Codesense LLC. Supported response times and escalation procedures are defined in the Enterprise Support Policy at codesense.dev/authstack/support/enterprise. Custom SLA terms may be negotiated as part of a Master Service Agreement.

### Contract

Enterprise licensees may request a Master Service Agreement (MSA) in place of the standard Terms of Service available at codesense.dev/terms. To initiate an MSA request, contact license@authstack.id. The standard terms govern until a fully executed MSA is in place. Invoice billing is available upon request.

### Audit

Codesense LLC may, upon 30 days' written notice and no more than once per calendar year, request a written certification from the licensee confirming their applicable license tier and annual gross revenue for the most recent fiscal year, and may request a list of Controlled Entities whose personnel have been granted access to the licensee's license keys. The licensee agrees to provide such certification within 15 business days of the request. For Enterprise licensees under an MSA, audit rights may be further defined therein.

### Ownership and Modifications

Codesense LLC retains all ownership, copyright, and intellectual property rights in the Software at all times. This license grants rights to use the Software; it does not transfer ownership of any kind.

All modifications to the Software made by the licensee remain the intellectual property of the licensee. Codesense LLC claims no ownership over licensee modifications unless they are voluntarily submitted as contributions to the AuthStack project under a separate Contributor License Agreement.

### Copyright

All copies, modifications, and distributions of the Software must retain the original copyright notice. Licensees may not remove, alter, or obscure any copyright, trademark, or attribution notices included in the Software.

### Data and Privacy

Codesense LLC does not collect, process, or retain any data that the licensee processes through the Software. All data processed by AuthStack remains solely within the licensee's infrastructure. For more information, see the Codesense LLC Privacy Policy at codesense.dev/privacy.

### Export Compliance

The Software may be subject to export control laws and regulations, including the U.S. Export Administration Regulations (EAR) and sanctions programs administered by OFAC. The licensee is solely responsible for complying with all applicable export control and sanctions laws in connection with the licensee's use of the Software.

### Disclaimer of Warranty

THIS SOFTWARE IS PROVIDED "AS IS," WITHOUT A WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND NONINFRINGEMENT. IN NO EVENT SHALL CODESENSE LLC OR ITS CONTRIBUTORS BE LIABLE FOR ANY CLAIM, DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES, OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF, OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE. IN NO EVENT SHALL CODESENSE LLC'S TOTAL CUMULATIVE LIABILITY TO ANY PARTY EXCEED THE GREATER OF (A) THE FEES PAID BY THAT PARTY TO CODESENSE LLC IN THE TWELVE MONTHS PRECEDING THE CLAIM, OR (B) ONE HUNDRED US DOLLARS (USD 100).

### Governing Law and Dispute Resolution

This license is governed by and construed in accordance with the laws of the State of Texas, United States, without regard to its conflict of law provisions.

Any dispute arising out of or relating to this license or the Software shall be resolved by binding arbitration administered by the American Arbitration Association under its Commercial Arbitration Rules. The arbitration shall take place in Plano, Texas. Judgment on the award rendered by the arbitrator may be entered in any court of competent jurisdiction.

Notwithstanding the foregoing, either party may seek injunctive or other equitable relief in any court of competent jurisdiction to prevent the actual or threatened infringement, misappropriation, or violation of a party's intellectual property rights.

---

For license purchases and inquiries: license@authstack.id

Privacy Policy: codesense.dev/privacy | Terms of Service: codesense.dev/terms | Support: codesense.dev/authstack/support
