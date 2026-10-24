(function () {
    'use strict';

    /******************************************************************************
    Copyright (c) Microsoft Corporation.

    Permission to use, copy, modify, and/or distribute this software for any
    purpose with or without fee is hereby granted.

    THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
    REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY
    AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
    INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM
    LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR
    OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR
    PERFORMANCE OF THIS SOFTWARE.
    ***************************************************************************** */
    /* global Reflect, Promise, SuppressedError, Symbol, Iterator */


    function __decorate(decorators, target, key, desc) {
        var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
        if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
        else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
        return c > 3 && r && Object.defineProperty(target, key, r), r;
    }

    function __classPrivateFieldGet(receiver, state, kind, f) {
        if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
        if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
        return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
    }

    function __classPrivateFieldSet(receiver, state, value, kind, f) {
        if (kind === "m") throw new TypeError("Private method is not writable");
        if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a setter");
        if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
        return (kind === "a" ? f.call(receiver, value) : f ? f.value = value : state.set(receiver, value)), value;
    }

    typeof SuppressedError === "function" ? SuppressedError : function (error, suppressed, message) {
        var e = new Error(message);
        return e.name = "SuppressedError", e.error = error, e.suppressed = suppressed, e;
    };

    /**
     * @license
     * Copyright 2019 Google LLC
     * SPDX-License-Identifier: BSD-3-Clause
     */
    const t$3=globalThis,e$4=t$3.ShadowRoot&&(void 0===t$3.ShadyCSS||t$3.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,s$2=Symbol(),o$4=new WeakMap;let n$3 = class n{constructor(t,e,o){if(this._$cssResult$=true,o!==s$2)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e;}get styleSheet(){let t=this.o;const s=this.t;if(e$4&&void 0===t){const e=void 0!==s&&1===s.length;e&&(t=o$4.get(s)),void 0===t&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),e&&o$4.set(s,t));}return t}toString(){return this.cssText}};const r$4=t=>new n$3("string"==typeof t?t:t+"",void 0,s$2),i$4=(t,...e)=>{const o=1===t.length?t[0]:e.reduce((e,s,o)=>e+(t=>{if(true===t._$cssResult$)return t.cssText;if("number"==typeof t)return t;throw Error("Value passed to 'css' function must be a 'css' function result: "+t+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+t[o+1],t[0]);return new n$3(o,t,s$2)},S$1=(s,o)=>{if(e$4)s.adoptedStyleSheets=o.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(const e of o){const o=document.createElement("style"),n=t$3.litNonce;void 0!==n&&o.setAttribute("nonce",n),o.textContent=e.cssText,s.appendChild(o);}},c$2=e$4?t=>t:t=>t instanceof CSSStyleSheet?(t=>{let e="";for(const s of t.cssRules)e+=s.cssText;return r$4(e)})(t):t;

    /**
     * @license
     * Copyright 2017 Google LLC
     * SPDX-License-Identifier: BSD-3-Clause
     */const{is:i$3,defineProperty:e$3,getOwnPropertyDescriptor:h$1,getOwnPropertyNames:r$3,getOwnPropertySymbols:o$3,getPrototypeOf:n$2}=Object,a$1=globalThis,c$1=a$1.trustedTypes,l$1=c$1?c$1.emptyScript:"",p$1=a$1.reactiveElementPolyfillSupport,d$1=(t,s)=>t,u$1={toAttribute(t,s){switch(s){case Boolean:t=t?l$1:null;break;case Object:case Array:t=null==t?t:JSON.stringify(t);}return t},fromAttribute(t,s){let i=t;switch(s){case Boolean:i=null!==t;break;case Number:i=null===t?null:Number(t);break;case Object:case Array:try{i=JSON.parse(t);}catch(t){i=null;}}return i}},f$1=(t,s)=>!i$3(t,s),b$1={attribute:true,type:String,converter:u$1,reflect:false,useDefault:false,hasChanged:f$1};Symbol.metadata??=Symbol("metadata"),a$1.litPropertyMetadata??=new WeakMap;let y$1 = class y extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t);}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,s=b$1){if(s.state&&(s.attribute=false),this._$Ei(),this.prototype.hasOwnProperty(t)&&((s=Object.create(s)).wrapped=true),this.elementProperties.set(t,s),!s.noAccessor){const i=Symbol(),h=this.getPropertyDescriptor(t,i,s);void 0!==h&&e$3(this.prototype,t,h);}}static getPropertyDescriptor(t,s,i){const{get:e,set:r}=h$1(this.prototype,t)??{get(){return this[s]},set(t){this[s]=t;}};return {get:e,set(s){const h=e?.call(this);r?.call(this,s),this.requestUpdate(t,h,i);},configurable:true,enumerable:true}}static getPropertyOptions(t){return this.elementProperties.get(t)??b$1}static _$Ei(){if(this.hasOwnProperty(d$1("elementProperties")))return;const t=n$2(this);t.finalize(),void 0!==t.l&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties);}static finalize(){if(this.hasOwnProperty(d$1("finalized")))return;if(this.finalized=true,this._$Ei(),this.hasOwnProperty(d$1("properties"))){const t=this.properties,s=[...r$3(t),...o$3(t)];for(const i of s)this.createProperty(i,t[i]);}const t=this[Symbol.metadata];if(null!==t){const s=litPropertyMetadata.get(t);if(void 0!==s)for(const[t,i]of s)this.elementProperties.set(t,i);}this._$Eh=new Map;for(const[t,s]of this.elementProperties){const i=this._$Eu(t,s);void 0!==i&&this._$Eh.set(i,t);}this.elementStyles=this.finalizeStyles(this.styles);}static finalizeStyles(s){const i=[];if(Array.isArray(s)){const e=new Set(s.flat(1/0).reverse());for(const s of e)i.unshift(c$2(s));}else void 0!==s&&i.push(c$2(s));return i}static _$Eu(t,s){const i=s.attribute;return  false===i?void 0:"string"==typeof i?i:"string"==typeof t?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=false,this.hasUpdated=false,this._$Em=null,this._$Ev();}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this));}addController(t){(this._$EO??=new Set).add(t),void 0!==this.renderRoot&&this.isConnected&&t.hostConnected?.();}removeController(t){this._$EO?.delete(t);}_$E_(){const t=new Map,s=this.constructor.elementProperties;for(const i of s.keys())this.hasOwnProperty(i)&&(t.set(i,this[i]),delete this[i]);t.size>0&&(this._$Ep=t);}createRenderRoot(){const t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return S$1(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(true),this._$EO?.forEach(t=>t.hostConnected?.());}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.());}attributeChangedCallback(t,s,i){this._$AK(t,i);}_$ET(t,s){const i=this.constructor.elementProperties.get(t),e=this.constructor._$Eu(t,i);if(void 0!==e&&true===i.reflect){const h=(void 0!==i.converter?.toAttribute?i.converter:u$1).toAttribute(s,i.type);this._$Em=t,null==h?this.removeAttribute(e):this.setAttribute(e,h),this._$Em=null;}}_$AK(t,s){const i=this.constructor,e=i._$Eh.get(t);if(void 0!==e&&this._$Em!==e){const t=i.getPropertyOptions(e),h="function"==typeof t.converter?{fromAttribute:t.converter}:void 0!==t.converter?.fromAttribute?t.converter:u$1;this._$Em=e;const r=h.fromAttribute(s,t.type);this[e]=r??this._$Ej?.get(e)??r,this._$Em=null;}}requestUpdate(t,s,i,e=false,h){if(void 0!==t){const r=this.constructor;if(false===e&&(h=this[t]),i??=r.getPropertyOptions(t),!((i.hasChanged??f$1)(h,s)||i.useDefault&&i.reflect&&h===this._$Ej?.get(t)&&!this.hasAttribute(r._$Eu(t,i))))return;this.C(t,s,i);} false===this.isUpdatePending&&(this._$ES=this._$EP());}C(t,s,{useDefault:i,reflect:e,wrapped:h},r){i&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,r??s??this[t]),true!==h||void 0!==r)||(this._$AL.has(t)||(this.hasUpdated||i||(s=void 0),this._$AL.set(t,s)),true===e&&this._$Em!==t&&(this._$Eq??=new Set).add(t));}async _$EP(){this.isUpdatePending=true;try{await this._$ES;}catch(t){Promise.reject(t);}const t=this.scheduleUpdate();return null!=t&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(const[t,s]of this._$Ep)this[t]=s;this._$Ep=void 0;}const t=this.constructor.elementProperties;if(t.size>0)for(const[s,i]of t){const{wrapped:t}=i,e=this[s];true!==t||this._$AL.has(s)||void 0===e||this.C(s,void 0,i,e);}}let t=false;const s=this._$AL;try{t=this.shouldUpdate(s),t?(this.willUpdate(s),this._$EO?.forEach(t=>t.hostUpdate?.()),this.update(s)):this._$EM();}catch(s){throw t=false,this._$EM(),s}t&&this._$AE(s);}willUpdate(t){}_$AE(t){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=true,this.firstUpdated(t)),this.updated(t);}_$EM(){this._$AL=new Map,this.isUpdatePending=false;}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return  true}update(t){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM();}updated(t){}firstUpdated(t){}};y$1.elementStyles=[],y$1.shadowRootOptions={mode:"open"},y$1[d$1("elementProperties")]=new Map,y$1[d$1("finalized")]=new Map,p$1?.({ReactiveElement:y$1}),(a$1.reactiveElementVersions??=[]).push("2.1.2");

    /**
     * @license
     * Copyright 2017 Google LLC
     * SPDX-License-Identifier: BSD-3-Clause
     */
    const t$2=globalThis,i$2=t=>t,s$1=t$2.trustedTypes,e$2=s$1?s$1.createPolicy("lit-html",{createHTML:t=>t}):void 0,h="$lit$",o$2=`lit$${Math.random().toFixed(9).slice(2)}$`,n$1="?"+o$2,r$2=`<${n$1}>`,l=document,c=()=>l.createComment(""),a=t=>null===t||"object"!=typeof t&&"function"!=typeof t,u=Array.isArray,d=t=>u(t)||"function"==typeof t?.[Symbol.iterator],f="[ \t\n\f\r]",v=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,_=/-->/g,m=/>/g,p=RegExp(`>|${f}(?:([^\\s"'>=/]+)(${f}*=${f}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`,"g"),g=/'/g,$=/"/g,y=/^(?:script|style|textarea|title)$/i,x=t=>(i,...s)=>({_$litType$:t,strings:i,values:s}),b=x(1),E=Symbol.for("lit-noChange"),A=Symbol.for("lit-nothing"),C=new WeakMap,P=l.createTreeWalker(l,129);function V(t,i){if(!u(t)||!t.hasOwnProperty("raw"))throw Error("invalid template strings array");return void 0!==e$2?e$2.createHTML(i):i}const N=(t,i)=>{const s=t.length-1,e=[];let n,l=2===i?"<svg>":3===i?"<math>":"",c=v;for(let i=0;i<s;i++){const s=t[i];let a,u,d=-1,f=0;for(;f<s.length&&(c.lastIndex=f,u=c.exec(s),null!==u);)f=c.lastIndex,c===v?"!--"===u[1]?c=_:void 0!==u[1]?c=m:void 0!==u[2]?(y.test(u[2])&&(n=RegExp("</"+u[2],"g")),c=p):void 0!==u[3]&&(c=p):c===p?">"===u[0]?(c=n??v,d=-1):void 0===u[1]?d=-2:(d=c.lastIndex-u[2].length,a=u[1],c=void 0===u[3]?p:'"'===u[3]?$:g):c===$||c===g?c=p:c===_||c===m?c=v:(c=p,n=void 0);const x=c===p&&t[i+1].startsWith("/>")?" ":"";l+=c===v?s+r$2:d>=0?(e.push(a),s.slice(0,d)+h+s.slice(d)+o$2+x):s+o$2+(-2===d?i:x);}return [V(t,l+(t[s]||"<?>")+(2===i?"</svg>":3===i?"</math>":"")),e]};class S{constructor({strings:t,_$litType$:i},e){let r;this.parts=[];let l=0,a=0;const u=t.length-1,d=this.parts,[f,v]=N(t,i);if(this.el=S.createElement(f,e),P.currentNode=this.el.content,2===i||3===i){const t=this.el.content.firstChild;t.replaceWith(...t.childNodes);}for(;null!==(r=P.nextNode())&&d.length<u;){if(1===r.nodeType){if(r.hasAttributes())for(const t of r.getAttributeNames())if(t.endsWith(h)){const i=v[a++],s=r.getAttribute(t).split(o$2),e=/([.?@])?(.*)/.exec(i);d.push({type:1,index:l,name:e[2],strings:s,ctor:"."===e[1]?I:"?"===e[1]?L:"@"===e[1]?z:H}),r.removeAttribute(t);}else t.startsWith(o$2)&&(d.push({type:6,index:l}),r.removeAttribute(t));if(y.test(r.tagName)){const t=r.textContent.split(o$2),i=t.length-1;if(i>0){r.textContent=s$1?s$1.emptyScript:"";for(let s=0;s<i;s++)r.append(t[s],c()),P.nextNode(),d.push({type:2,index:++l});r.append(t[i],c());}}}else if(8===r.nodeType)if(r.data===n$1)d.push({type:2,index:l});else {let t=-1;for(;-1!==(t=r.data.indexOf(o$2,t+1));)d.push({type:7,index:l}),t+=o$2.length-1;}l++;}}static createElement(t,i){const s=l.createElement("template");return s.innerHTML=t,s}}function M(t,i,s=t,e){if(i===E)return i;let h=void 0!==e?s._$Co?.[e]:s._$Cl;const o=a(i)?void 0:i._$litDirective$;return h?.constructor!==o&&(h?._$AO?.(false),void 0===o?h=void 0:(h=new o(t),h._$AT(t,s,e)),void 0!==e?(s._$Co??=[])[e]=h:s._$Cl=h),void 0!==h&&(i=M(t,h._$AS(t,i.values),h,e)),i}class R{constructor(t,i){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=i;}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){const{el:{content:i},parts:s}=this._$AD,e=(t?.creationScope??l).importNode(i,true);P.currentNode=e;let h=P.nextNode(),o=0,n=0,r=s[0];for(;void 0!==r;){if(o===r.index){let i;2===r.type?i=new k(h,h.nextSibling,this,t):1===r.type?i=new r.ctor(h,r.name,r.strings,this,t):6===r.type&&(i=new Z(h,this,t)),this._$AV.push(i),r=s[++n];}o!==r?.index&&(h=P.nextNode(),o++);}return P.currentNode=l,e}p(t){let i=0;for(const s of this._$AV) void 0!==s&&(void 0!==s.strings?(s._$AI(t,s,i),i+=s.strings.length-2):s._$AI(t[i])),i++;}}class k{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,i,s,e){this.type=2,this._$AH=A,this._$AN=void 0,this._$AA=t,this._$AB=i,this._$AM=s,this.options=e,this._$Cv=e?.isConnected??true;}get parentNode(){let t=this._$AA.parentNode;const i=this._$AM;return void 0!==i&&11===t?.nodeType&&(t=i.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,i=this){t=M(this,t,i),a(t)?t===A||null==t||""===t?(this._$AH!==A&&this._$AR(),this._$AH=A):t!==this._$AH&&t!==E&&this._(t):void 0!==t._$litType$?this.$(t):void 0!==t.nodeType?this.T(t):d(t)?this.k(t):this._(t);}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t));}_(t){this._$AH!==A&&a(this._$AH)?this._$AA.nextSibling.data=t:this.T(l.createTextNode(t)),this._$AH=t;}$(t){const{values:i,_$litType$:s}=t,e="number"==typeof s?this._$AC(t):(void 0===s.el&&(s.el=S.createElement(V(s.h,s.h[0]),this.options)),s);if(this._$AH?._$AD===e)this._$AH.p(i);else {const t=new R(e,this),s=t.u(this.options);t.p(i),this.T(s),this._$AH=t;}}_$AC(t){let i=C.get(t.strings);return void 0===i&&C.set(t.strings,i=new S(t)),i}k(t){u(this._$AH)||(this._$AH=[],this._$AR());const i=this._$AH;let s,e=0;for(const h of t)e===i.length?i.push(s=new k(this.O(c()),this.O(c()),this,this.options)):s=i[e],s._$AI(h),e++;e<i.length&&(this._$AR(s&&s._$AB.nextSibling,e),i.length=e);}_$AR(t=this._$AA.nextSibling,s){for(this._$AP?.(false,true,s);t!==this._$AB;){const s=i$2(t).nextSibling;i$2(t).remove(),t=s;}}setConnected(t){ void 0===this._$AM&&(this._$Cv=t,this._$AP?.(t));}}class H{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,i,s,e,h){this.type=1,this._$AH=A,this._$AN=void 0,this.element=t,this.name=i,this._$AM=e,this.options=h,s.length>2||""!==s[0]||""!==s[1]?(this._$AH=Array(s.length-1).fill(new String),this.strings=s):this._$AH=A;}_$AI(t,i=this,s,e){const h=this.strings;let o=false;if(void 0===h)t=M(this,t,i,0),o=!a(t)||t!==this._$AH&&t!==E,o&&(this._$AH=t);else {const e=t;let n,r;for(t=h[0],n=0;n<h.length-1;n++)r=M(this,e[s+n],i,n),r===E&&(r=this._$AH[n]),o||=!a(r)||r!==this._$AH[n],r===A?t=A:t!==A&&(t+=(r??"")+h[n+1]),this._$AH[n]=r;}o&&!e&&this.j(t);}j(t){t===A?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"");}}class I extends H{constructor(){super(...arguments),this.type=3;}j(t){this.element[this.name]=t===A?void 0:t;}}class L extends H{constructor(){super(...arguments),this.type=4;}j(t){this.element.toggleAttribute(this.name,!!t&&t!==A);}}class z extends H{constructor(t,i,s,e,h){super(t,i,s,e,h),this.type=5;}_$AI(t,i=this){if((t=M(this,t,i,0)??A)===E)return;const s=this._$AH,e=t===A&&s!==A||t.capture!==s.capture||t.once!==s.once||t.passive!==s.passive,h=t!==A&&(s===A||e);e&&this.element.removeEventListener(this.name,this,s),h&&this.element.addEventListener(this.name,this,t),this._$AH=t;}handleEvent(t){"function"==typeof this._$AH?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t);}}class Z{constructor(t,i,s){this.element=t,this.type=6,this._$AN=void 0,this._$AM=i,this.options=s;}get _$AU(){return this._$AM._$AU}_$AI(t){M(this,t);}}const B=t$2.litHtmlPolyfillSupport;B?.(S,k),(t$2.litHtmlVersions??=[]).push("3.3.2");const D=(t,i,s)=>{const e=s?.renderBefore??i;let h=e._$litPart$;if(void 0===h){const t=s?.renderBefore??null;e._$litPart$=h=new k(i.insertBefore(c(),t),t,void 0,s??{});}return h._$AI(t),h};

    /**
     * @license
     * Copyright 2017 Google LLC
     * SPDX-License-Identifier: BSD-3-Clause
     */const s=globalThis;let i$1 = class i extends y$1{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0;}createRenderRoot(){const t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){const r=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=D(r,this.renderRoot,this.renderOptions);}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(true);}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(false);}render(){return E}};i$1._$litElement$=true,i$1["finalized"]=true,s.litElementHydrateSupport?.({LitElement:i$1});const o$1=s.litElementPolyfillSupport;o$1?.({LitElement:i$1});(s.litElementVersions??=[]).push("4.2.2");

    /**
     * @license
     * Copyright 2017 Google LLC
     * SPDX-License-Identifier: BSD-3-Clause
     */
    const t$1=t=>(e,o)=>{ void 0!==o?o.addInitializer(()=>{customElements.define(t,e);}):customElements.define(t,e);};

    /**
     * @license
     * Copyright 2017 Google LLC
     * SPDX-License-Identifier: BSD-3-Clause
     */const o={attribute:true,type:String,converter:u$1,reflect:false,hasChanged:f$1},r$1=(t=o,e,r)=>{const{kind:n,metadata:i}=r;let s=globalThis.litPropertyMetadata.get(i);if(void 0===s&&globalThis.litPropertyMetadata.set(i,s=new Map),"setter"===n&&((t=Object.create(t)).wrapped=true),s.set(r.name,t),"accessor"===n){const{name:o}=r;return {set(r){const n=e.get.call(this);e.set.call(this,r),this.requestUpdate(o,n,t,true,r);},init(e){return void 0!==e&&this.C(o,void 0,t,e),e}}}if("setter"===n){const{name:o}=r;return function(r){const n=this[o];e.call(this,r),this.requestUpdate(o,n,t,true,r);}}throw Error("Unsupported decorator location: "+n)};function n(t){return (e,o)=>"object"==typeof o?r$1(t,e,o):((t,e,o)=>{const r=e.hasOwnProperty(o);return e.constructor.createProperty(o,t),r?Object.getOwnPropertyDescriptor(e,o):void 0})(t,e,o)}

    /**
     * @license
     * Copyright 2017 Google LLC
     * SPDX-License-Identifier: BSD-3-Clause
     */function r(r){return n({...r,state:true,attribute:false})}

    /**
     * @license
     * Copyright 2017 Google LLC
     * SPDX-License-Identifier: BSD-3-Clause
     */
    const t={ATTRIBUTE:1},e$1=t=>(...e)=>({_$litDirective$:t,values:e});class i{constructor(t){}get _$AU(){return this._$AM._$AU}_$AT(t,e,i){this._$Ct=t,this._$AM=e,this._$Ci=i;}_$AS(t,e){return this.update(t,e)}update(t,e){return this.render(...e)}}

    /**
     * @license
     * Copyright 2018 Google LLC
     * SPDX-License-Identifier: BSD-3-Clause
     */const e=e$1(class extends i{constructor(t$1){if(super(t$1),t$1.type!==t.ATTRIBUTE||"class"!==t$1.name||t$1.strings?.length>2)throw Error("`classMap()` can only be used in the `class` attribute and must be the only part in the attribute.")}render(t){return " "+Object.keys(t).filter(s=>t[s]).join(" ")+" "}update(s,[i]){if(void 0===this.st){this.st=new Set,void 0!==s.strings&&(this.nt=new Set(s.strings.join(" ").split(/\s/).filter(t=>""!==t)));for(const t in i)i[t]&&!this.nt?.has(t)&&this.st.add(t);return this.render(i)}const r=s.element.classList;for(const t of this.st)t in i||(r.remove(t),this.st.delete(t));for(const t in i){const s=!!i[t];s===this.st.has(t)||this.nt?.has(t)||(s?(r.add(t),this.st.add(t)):(r.remove(t),this.st.delete(t)));}return E}});

    // ── Types ────────────────────────────────────────────────────────────────────
    // Every AuthStack endpoint sets this header, and the backend exposes it through CORS so
    // cross-origin apps can read it.
    const LICENSE_HEADER = 'X-AuthStack';
    // ── AuthManager ───────────────────────────────────────────────────────────────
    class AuthManager extends EventTarget {
        constructor() {
            super(...arguments);
            this._state = {
                status: 'idle',
                accessToken: null,
                accessTokenInCookie: false,
                error: null,
            };
            this._baseUrl = '';
            // Resolves when the most recent refreshTokens() call settles (success or failure).
            // Never rejects — consumers use .then(checkAuth) without needing .catch().
            // Initialized to a resolved promise so pages that never call refresh don't hang.
            this._ready = Promise.resolve();
            // Undefined until a response reports it. Unknown is deliberately not treated as unregistered,
            // so a licensed site never shows attribution for the moment before the first response arrives.
            this._licenseStatus = undefined;
            // Shared by concurrent callers so several components mounting together cost one request.
            this._licenseProbe = undefined;
        }
        // display only — server is the source of truth for authorization;
        // never gate access decisions on the client-side JWT payload.
        get user() {
            const token = this._state.accessToken;
            if (!token)
                return null;
            try {
                const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
                const user = JSON.parse(decodeURIComponent(atob(payload).split('').map(c => '%' + c.charCodeAt(0).toString(16).padStart(2, '0')).join('')));
                if (typeof user.exp === 'number' && user.exp * 1000 < Date.now())
                    return null;
                return user;
            }
            catch {
                return null;
            }
        }
        get accessToken() { return this._state.accessToken; }
        get accessTokenInCookie() { return this._state.accessTokenInCookie; }
        get status() { return this._state.status; }
        get isAuthenticated() { return this._state.status === 'authenticated'; }
        get error() { return this._state.error; }
        get state() { return { ...this._state }; }
        /** License state last reported by the backend, or undefined until a response has reported it. */
        get licenseStatus() { return this._licenseStatus; }
        /**
         * Resolves when the most recent refreshTokens() call settles.
         * Use this on MPA pages to wait for session hydration before reading auth state —
         * calling getUser() synchronously races the async refresh and always sees no token.
         *
         * @example
         *   authManager.ready.then(() => { if (!getUser()) navigate('/'); });
         */
        get ready() { return this._ready; }
        configure(config) {
            this._baseUrl = (typeof config === 'string' ? config : config.baseUrl).replace(/\/$/, '');
        }
        /** Clears auth state without a network call. */
        clearAuth() {
            this._update({ status: 'idle', accessToken: null, accessTokenInCookie: false, error: null });
        }
        /** Restores the access token from persistent storage (e.g. sessionStorage in MPA mode). */
        restoreSession(tokens) {
            const at = tokens.accessToken ?? this._state.accessToken;
            if (!at)
                return;
            this._update({ status: 'authenticated', accessToken: at, accessTokenInCookie: false, error: null });
        }
        /** Updates the access token directly (e.g. after re-auth in base query). */
        setTokens(tokens) {
            this._update({ status: 'authenticated', accessToken: tokens.accessToken, accessTokenInCookie: false, error: null });
        }
        /**
         * Exchanges a one-time nonce (from the /auth/callback URL) for tokens or registration info.
         * Calls GET {baseUrl}/exchange?state=<nonce>.
         * Returns { status: 'ok' } on successful sign-in, or { status: 'registration_required', ... }
         * when the user has not yet registered. Throws on network/server failure.
         */
        async exchangeNonce(nonce) {
            this._update({ ...this._state, status: 'pending', error: null });
            const url = `${this._baseUrl}/exchange?state=${encodeURIComponent(nonce)}`;
            const res = await fetch(url, { credentials: 'include' });
            this._recordLicense(res);
            if (!res.ok) {
                const body = await res.json().catch(() => ({}));
                const message = body.message ?? `Exchange failed (${res.status})`;
                this._update({ ...this._state, status: 'error', error: message });
                throw new Error(message);
            }
            const data = await res.json();
            if (data.status === 'registration_required') {
                this._update({ ...this._state, status: 'idle', error: null });
                return { status: 'registration_required', info: { email: data.email, name: data.name }, state: nonce };
            }
            if (data.accessTokenInCookie)
                this._update({ status: 'authenticated', accessToken: null, accessTokenInCookie: true, error: null });
            else
                this.setTokens({ accessToken: data.accessToken });
            return { status: 'ok' };
        }
        /**
         * Fetches registration info for a pending state nonce.
         * Calls GET {baseUrl}/exchange?state=<nonce> and expects registration_required status.
         * Throws if the state has expired or is not in a registration_required state.
         */
        async getRegistrationInfo(state) {
            const url = `${this._baseUrl}/exchange?state=${encodeURIComponent(state)}`;
            const res = await fetch(url, { credentials: 'include' });
            this._recordLicense(res);
            if (!res.ok) {
                const body = await res.json().catch(() => ({}));
                throw new Error(body.message ?? `Exchange failed (${res.status})`);
            }
            const data = await res.json();
            if (data.status !== 'registration_required')
                throw new Error('Registration state not found or expired.');
            // email is absent when the page was refreshed — the server only reveals it once.
            if (!data.email)
                throw new Error('Registration page was refreshed. Please sign in again to continue.');
            return { email: data.email, name: data.name };
        }
        /**
         * Submits the registration form. Calls POST {baseUrl}/register with { state, name }.
         * Sets auth tokens on success. Throws on failure.
         */
        async register(state, name) {
            const res = await fetch(`${this._baseUrl}/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ state, name }),
            });
            this._recordLicense(res);
            if (!res.ok) {
                const body = await res.json().catch(() => ({}));
                throw new Error(body.message ?? `Registration failed (${res.status})`);
            }
            const regData = await res.json();
            if (regData.accessTokenInCookie)
                this._update({ status: 'authenticated', accessToken: null, accessTokenInCookie: true, error: null });
            else
                this.setTokens(regData);
        }
        /**
         * Rotates the session. Calls POST {baseUrl}/refresh — the HttpOnly session cookie
         * is sent automatically by the browser. Throws on failure.
         *
         * Also updates `ready` so MPA pages can await session hydration without coordinating
         * their own promise — just call refreshTokens() on page load and check authManager.ready.
         */
        refreshTokens() {
            const op = this._doRefresh();
            // Store a non-rejecting mirror so .ready consumers never need .catch().
            // _ready is set synchronously before the first await, so callers that check
            // .ready immediately after calling refreshTokens() see the pending operation.
            this._ready = op.then(() => { }, () => { });
            return op;
        }
        async _doRefresh() {
            const res = await fetch(`${this._baseUrl}/refresh`, {
                method: 'POST',
                credentials: 'include',
            });
            this._recordLicense(res);
            if (!res.ok) {
                const body = await res.json().catch(() => ({}));
                const message = body.message ?? `Refresh failed (${res.status})`;
                this._update({ status: 'error', accessToken: null, accessTokenInCookie: false, error: message });
                throw new Error(message);
            }
            const refreshData = await res.json();
            if (refreshData.accessTokenInCookie)
                this._update({ status: 'authenticated', accessToken: null, accessTokenInCookie: true, error: null });
            else
                this.setTokens(refreshData);
        }
        /**
         * Revokes the current session. Calls POST {baseUrl}/logout — the HttpOnly session
         * cookie is sent automatically and cleared by the server response.
         * Always clears local state regardless of server response.
         */
        async logout() {
            try {
                const res = await fetch(`${this._baseUrl}/logout`, {
                    method: 'POST',
                    credentials: 'include',
                });
                this._recordLicense(res);
            }
            catch { /* best-effort — clear state regardless */ }
            this.clearAuth();
        }
        /**
         * Resolves the backend's license state. When no earlier response has reported it, probes
         * GET {baseUrl}/providers, which is public and carries the same header as every endpoint.
         * Concurrent callers share one request. Never rejects: an unreachable backend resolves
         * undefined, and the next call probes again.
         */
        resolveLicenseStatus() {
            if (this._licenseStatus)
                return Promise.resolve(this._licenseStatus);
            if (!this._licenseProbe) {
                // Cleared in finally (which runs after this assignment) so a failed probe is retried
                // rather than cached as a permanent unknown.
                this._licenseProbe = this._probeLicense().finally(() => { this._licenseProbe = undefined; });
            }
            return this._licenseProbe;
        }
        async _probeLicense() {
            try {
                const res = await fetch(`${this._baseUrl}/providers`);
                this._recordLicense(res);
            }
            catch {
                // An unreachable backend says nothing about the license. Leave the status unknown so
                // no attribution is shown for a failure that is not a licensing problem.
            }
            return this._licenseStatus;
        }
        /**
         * Records the license state carried on an AuthStack response.
         * A missing or unrecognised header counts as unregistered only on a successful response. The
         * backend sets the header itself, so a 2xx without it was either never licensed or had the
         * header stripped on the way, while an error page from a proxy or load balancer says nothing
         * about the license and must not put attribution on a licensed site during an outage.
         */
        _recordLicense(res) {
            const reported = res.headers?.get(LICENSE_HEADER)?.trim().toLowerCase();
            let next;
            if (reported === 'ok' || reported === 'unregistered' || reported === 'expired')
                next = reported;
            else if (res.ok)
                next = 'unregistered';
            if (!next || next === this._licenseStatus)
                return;
            this._licenseStatus = next;
            // A separate event from 'change' so auth-state listeners are not woken by license updates.
            this.dispatchEvent(new Event('license'));
        }
        _update(next) {
            this._state = next;
            this.dispatchEvent(new Event('change'));
        }
    }
    /** Singleton instance. Configure once via authManager.configure(...) during app init. */
    const authManager = new AuthManager();

    function navigate(path, mode) {
        if (mode === 'mpa') {
            window.location.href = path;
            return;
        }
        if (mode === 'hash') {
            // Assigning location.hash triggers the native hashchange event, which includes
            // correct oldURL/newURL values that routers rely on. history.pushState +
            // a synthetic HashChangeEvent leaves those properties empty and breaks routers.
            window.location.hash = path.startsWith('#') ? path.slice(1) : path;
            return;
        }
        // SPA: pushState + popstate so the router picks up the new URL without a page load.
        history.pushState(null, '', path);
        window.dispatchEvent(new PopStateEvent('popstate'));
    }

    let _config = null;
    function configure(config) {
        _config = {
            ...config,
            baseUrl: config.baseUrl.replace(/\/$/, ''),
            mode: config.mode ?? 'spa',
        };
        authManager.configure({ baseUrl: _config.baseUrl });
    }
    function getConfig() {
        return _config;
    }
    function getUser() { return authManager.user; }
    function redirectIfSignedIn() {
        const config = getConfig();
        if (!config || !authManager.user)
            return;
        navigate(config.redirects.signedIn, config.mode);
    }
    async function signOut() {
        const config = getConfig();
        await authManager.logout();
        navigate(config?.redirects?.signedOut ?? '/', config?.mode ?? 'mpa');
    }

    // The brand mark is inlined rather than loaded by URL, so it still renders under a strict
    // img-src CSP and cannot be removed by blocking or stubbing a single asset request. Shared by
    // every component that needs the AuthStack mark, so the drawing exists in exactly one place.
    const AUTHSTACK_MARK = b `<svg xmlns="http://www.w3.org/2000/svg" viewBox="225.459 222.42 229.082 223.879" aria-hidden="true" focusable="false">
    <polyline points="241,376 241,296 299,238 381,238 439,296 439,376" fill="none" stroke="#0393cb" stroke-width="31" stroke-linecap="round" stroke-linejoin="round"/>
    <line x1="333.86" y1="340.278" x2="346.14" y2="340.278" stroke="#0393cb" stroke-width="36" stroke-linecap="round"/>
    <line x1="315.4" y1="384.278" x2="364.6" y2="384.278" stroke="#0393cb" stroke-width="36" stroke-linecap="round"/>
    <line x1="287" y1="428.278" x2="393" y2="428.278" stroke="#0393cb" stroke-width="36" stroke-linecap="round"/>
</svg>`;

    var _AuthStackSignIn_noRedirect_accessor_storage, _AuthStackSignIn__loadingProvider_accessor_storage, _AuthStackSignIn__mlEmail_accessor_storage, _AuthStackSignIn__mlStatus_accessor_storage, _AuthStackSignIn__mlError_accessor_storage;
    const ICONS = {
        google: b `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24">
        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    </svg>`,
        github: b `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/>
    </svg>`,
        microsoft: b `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24">
        <rect x="1" y="1" width="10" height="10" fill="#F25022"/>
        <rect x="13" y="1" width="10" height="10" fill="#7FBA00"/>
        <rect x="1" y="13" width="10" height="10" fill="#00A4EF"/>
        <rect x="13" y="13" width="10" height="10" fill="#FFB900"/>
    </svg>`,
        apple: b `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"/>
    </svg>`,
    };
    // The magic-link item's mark. Deliberately not in ICONS: that map is keyed by provider id and
    // holds third-party brand marks, each carrying its owner's fixed colours. This one is our own
    // control, so it is drawn in currentColor and takes the button's text colour.
    const MAIL_ICON = b `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
    <rect x="2" y="4" width="20" height="16" rx="2"/>
    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
</svg>`;
    // These styles live in the shadow root so host-page CSS cannot restyle or hide the credit the way
    // it can the light-DOM controls. The credit is a direct child of the shadow root with no wrapper,
    // so it joins the host element's own layout (its display and gap) as one more item after the
    // slotted controls, and removing it leaves the controls exactly where they were. The mark keeps a
    // fixed brand blue so attribution cannot be themed away, while the words take a softened form of
    // the host's own text colour: that colour is readable on whatever ground the page paints, light or
    // dark, which no single fixed grey can be. Text properties are set explicitly because inherited
    // ones (font, letter-spacing) do cross the shadow boundary.
    const attributionStyles = i$4 `
    /* Auto inline margins centre the credit whether the host lays its children out as flex, grid
       or plain blocks, and fit-content keeps the link from spanning the whole row. The top margin
       adds to the host's gap, so the credit reads as set apart from the sign-in controls rather
       than as one more entry in their list, and still clears the last control when the host sets
       no gap. The block padding lifts the link to a 24px target height. */
    .credit {
        display: flex;
        align-items: center;
        gap: 0.25rem;
        width: fit-content;
        margin-inline: auto;
        margin-block-start: 0.5rem;
        padding-block: 0.25rem;
        font: 400 0.8125rem/1rem -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif;
        letter-spacing: normal;
        text-transform: none;
        /* The fixed grey is only a fallback for browsers without color-mix. */
        color: #6b7280;
        color: color-mix(in srgb, currentColor 65%, transparent);
        text-decoration: none;
        white-space: nowrap;
    }

    .credit:hover {
        text-decoration: underline;
        text-underline-offset: 2px;
    }

    .credit:focus-visible {
        outline: 2px solid #0393cb;
        outline-offset: 2px;
        border-radius: 2px;
    }

    .credit__name {
        font-weight: 600;
    }

    /* Sized to the credit's line rather than to the controls, so the mark reads as part of the
       wording. Width follows the 229:224 viewBox so the drawing is never squashed. */
    .credit svg {
        flex: none;
        width: 0.895rem;
        height: 0.875rem;
    }
`;
    let AuthStackSignIn = class AuthStackSignIn extends i$1 {
        get noRedirect() { return __classPrivateFieldGet(this, _AuthStackSignIn_noRedirect_accessor_storage, "f"); }
        set noRedirect(value) { __classPrivateFieldSet(this, _AuthStackSignIn_noRedirect_accessor_storage, value, "f"); }
        get _loadingProvider() { return __classPrivateFieldGet(this, _AuthStackSignIn__loadingProvider_accessor_storage, "f"); }
        set _loadingProvider(value) { __classPrivateFieldSet(this, _AuthStackSignIn__loadingProvider_accessor_storage, value, "f"); }
        get _mlEmail() { return __classPrivateFieldGet(this, _AuthStackSignIn__mlEmail_accessor_storage, "f"); }
        set _mlEmail(value) { __classPrivateFieldSet(this, _AuthStackSignIn__mlEmail_accessor_storage, value, "f"); }
        get _mlStatus() { return __classPrivateFieldGet(this, _AuthStackSignIn__mlStatus_accessor_storage, "f"); }
        set _mlStatus(value) { __classPrivateFieldSet(this, _AuthStackSignIn__mlStatus_accessor_storage, value, "f"); }
        get _mlError() { return __classPrivateFieldGet(this, _AuthStackSignIn__mlError_accessor_storage, "f"); }
        set _mlError(value) { __classPrivateFieldSet(this, _AuthStackSignIn__mlError_accessor_storage, value, "f"); }
        constructor() {
            super();
            _AuthStackSignIn_noRedirect_accessor_storage.set(this, false);
            _AuthStackSignIn__loadingProvider_accessor_storage.set(this, null);
            _AuthStackSignIn__mlEmail_accessor_storage.set(this, '');
            _AuthStackSignIn__mlStatus_accessor_storage.set(this, 'idle');
            _AuthStackSignIn__mlError_accessor_storage.set(this, null);
            this._license = undefined;
            this._onPageShow = (e) => {
                if (!e.persisted)
                    return;
                this._loadingProvider = null;
                // config.js refreshes tokens on persisted pageshow (its listener runs first),
                // so authManager.ready reflects the refreshed state by the time we check.
                if (!this.noRedirect)
                    authManager.ready.then(() => redirectIfSignedIn());
            };
            this._onLicense = () => {
                this.applyLicense(authManager.licenseStatus);
            };
            this._attributionRoot = this.attachShadow({ mode: 'open' });
            S$1(this._attributionRoot, [attributionStyles]);
            // Once a shadow root exists, light-DOM children only show through a slot, so the bare slot
            // goes in straight away rather than leaving the controls hidden until the license resolves.
            D(this.renderAttribution(), this._attributionRoot);
        }
        createRenderRoot() {
            return this;
        }
        connectedCallback() {
            super.connectedCallback();
            // Redirect only after the silent refresh settles — checking synchronously
            // always sees no token because auth state is established asynchronously.
            if (!this.noRedirect)
                authManager.ready.then(() => redirectIfSignedIn());
            window.addEventListener('pageshow', this._onPageShow);
            authManager.addEventListener('license', this._onLicense);
            // A status reported before this element mounted fires no further event, so apply it now.
            this.applyLicense(authManager.licenseStatus);
            // Without configure() there is no backend to ask; the missing-config message renders instead.
            // resolveLicenseStatus never rejects, and its result arrives through the license event.
            if (getConfig())
                authManager.resolveLicenseStatus();
        }
        disconnectedCallback() {
            super.disconnectedCallback();
            window.removeEventListener('pageshow', this._onPageShow);
            authManager.removeEventListener('license', this._onLicense);
        }
        applyLicense(status) {
            if (status === this._license)
                return;
            this._license = status;
            D(this.renderAttribution(), this._attributionRoot);
        }
        renderAttribution() {
            // No key and a lapsed key are both unregistered use under the license. An unknown status
            // renders the plain slot, so licensed sites never flash attribution while the probe runs.
            if (this._license !== 'unregistered' && this._license !== 'expired') {
                return b `<slot></slot>`;
            }
            return b `
            <slot></slot>
            <a class="credit" href="https://authstack.id" target="_blank" rel="noopener noreferrer">
                Powered by ${AUTHSTACK_MARK} <span class="credit__name">AuthStack</span>
            </a>
        `;
        }
        handleClick(providerId) {
            const config = getConfig();
            if (!config || this._loadingProvider !== null)
                return;
            this._loadingProvider = providerId;
            window.location.href = `${config.baseUrl}/oauth/login?provider=${encodeURIComponent(providerId)}`;
        }
        async handleMagicLinkSubmit(e) {
            e.preventDefault();
            const email = this._mlEmail.trim();
            if (!email)
                return;
            const config = getConfig();
            if (!config)
                return;
            this._mlStatus = 'submitting';
            this._mlError = null;
            try {
                const res = await fetch(`${config.baseUrl}/magic-link/send`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email }),
                });
                if (!res.ok) {
                    const body = await res.json().catch(() => ({}));
                    throw new Error(body.message ?? `Request failed (${res.status})`);
                }
                this._mlStatus = 'sent';
            }
            catch (err) {
                this._mlStatus = 'idle';
                this._mlError = err instanceof Error ? err.message : 'Something went wrong. Please try again.';
            }
        }
        render() {
            const config = getConfig();
            if (!config) {
                return b `
                <p class="authstack-missing-config" role="alert">
                    AuthStack.configure() has not been called.
                </p>
                <button class="authstack-sign-in__btn authstack-sign-in__btn--disabled" disabled>Sign in</button>
            `;
            }
            // Any in-flight action (OAuth redirect or magic-link submit) disables all other controls.
            const anyBusy = this._loadingProvider !== null || this._mlStatus === 'submitting';
            return b `${config.signInItems.map(p => {
            if ('type' in p) {
                return p.label
                    ? b `<div class="authstack-sign-in__divider"><span>${p.label}</span></div>`
                    : b `<hr class="authstack-sign-in__divider">`;
            }
            // Magic-link item — renders as an inline email form rather than a redirect button.
            if (p.id === 'magic-link') {
                const ml = p;
                if (this._mlStatus === 'sent') {
                    return b `
                        <div class="authstack-sign-in__ml-sent">
                            <svg class="authstack-sign-in__ml-sent-icon" xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                <path d="M22 13V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h8"/>
                                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
                                <path d="m16 19 2 2 4-4"/>
                            </svg>
                            <p class="authstack-sign-in__ml-sent-title">Check your inbox</p>
                            <p class="authstack-sign-in__ml-sent-body">We sent a sign-in link to <strong>${this._mlEmail}</strong>.</p>
                            <button
                                class="authstack-sign-in__ml-retry"
                                @click=${() => { this._mlStatus = 'idle'; this._mlError = null; }}>
                                Send again
                            </button>
                        </div>
                    `;
                }
                const isSubmitting = this._mlStatus === 'submitting';
                return b `
                    <form class="authstack-sign-in__ml" @submit=${this.handleMagicLinkSubmit} novalidate>
                        <div class="authstack-sign-in__ml-field">
                            <label class="authstack-sign-in__ml-label" for="authstack-ml-email">
                                ${ml.label ?? 'Email'}
                            </label>
                            <input
                                id="authstack-ml-email"
                                class="authstack-sign-in__ml-input"
                                type="email"
                                .value=${this._mlEmail}
                                @input=${(e) => { this._mlEmail = e.target.value; }}
                                ?disabled=${anyBusy}
                                required
                                autocomplete="email"
                                placeholder=${ml.placeholder ?? 'you@example.com'} />
                        </div>
                        ${this._mlError ? b `<div class="authstack-sign-in__ml-error" role="alert">${this._mlError}</div>` : A}
                        <!-- Carries the same __icon / __label pair as the provider buttons so a host
                             stylesheet can render it as one more option in the list rather than
                             having to rebuild the internals. The spinner is the shared __spinner,
                             not an __ml- variant, for the same reason. -->
                        <button
                            class="authstack-sign-in__ml-submit"
                            type="submit"
                            ?disabled=${anyBusy || !this._mlEmail.trim()}
                            aria-busy=${isSubmitting ? 'true' : 'false'}>
                            ${isSubmitting
                    ? b `<span class="authstack-sign-in__spinner" aria-hidden="true"></span>`
                    : b `<span class="authstack-sign-in__icon" aria-hidden="true">${MAIL_ICON}</span>`}
                            <span class="authstack-sign-in__label">${ml.submitLabel ?? 'Send sign-in link'}</span>
                        </button>
                    </form>
                `;
            }
            // OAuth / OIDC / SAML provider — redirect button.
            const provider = p;
            const isLoading = this._loadingProvider === provider.id;
            const hasIcon = provider.icon !== false && (typeof provider.icon === 'string' || provider.id in ICONS);
            const icon = provider.icon === false
                ? A
                : typeof provider.icon === 'string'
                    ? b `<img class="authstack-sign-in__icon" src=${provider.icon} alt="" aria-hidden="true">`
                    : provider.id in ICONS
                        ? b `<span class="authstack-sign-in__icon" aria-hidden="true">${ICONS[provider.id]}</span>`
                        : A;
            const spinner = b `<span class="authstack-sign-in__spinner" aria-hidden="true"></span>`;
            return b `
                <button
                    class=${e({
                'authstack-sign-in__btn': true,
                'authstack-sign-in__btn--loading': isLoading,
                'authstack-sign-in__btn--disabled': anyBusy,
            })}
                    ?disabled=${anyBusy}
                    aria-busy=${isLoading ? 'true' : 'false'}
                    aria-label=${isLoading ? 'Signing in…' : provider.label}
                    @click=${() => this.handleClick(provider.id)}>
                    ${isLoading && hasIcon ? spinner : icon}
                    ${isLoading && !hasIcon ? spinner : A}
                    <span class="authstack-sign-in__label">${provider.label}</span>
                </button>
            `;
        })}`;
        }
    };
    _AuthStackSignIn_noRedirect_accessor_storage = new WeakMap();
    _AuthStackSignIn__loadingProvider_accessor_storage = new WeakMap();
    _AuthStackSignIn__mlEmail_accessor_storage = new WeakMap();
    _AuthStackSignIn__mlStatus_accessor_storage = new WeakMap();
    _AuthStackSignIn__mlError_accessor_storage = new WeakMap();
    __decorate([
        n({ type: Boolean, attribute: 'no-redirect' })
    ], AuthStackSignIn.prototype, "noRedirect", null);
    __decorate([
        r()
    ], AuthStackSignIn.prototype, "_loadingProvider", null);
    __decorate([
        r()
    ], AuthStackSignIn.prototype, "_mlEmail", null);
    __decorate([
        r()
    ], AuthStackSignIn.prototype, "_mlStatus", null);
    __decorate([
        r()
    ], AuthStackSignIn.prototype, "_mlError", null);
    AuthStackSignIn = __decorate([
        t$1('authstack-sign-in')
    ], AuthStackSignIn);

    var _AuthStackCallback__status_accessor_storage, _AuthStackCallback__error_accessor_storage, _AuthStackCallback__failureCode_accessor_storage, _AuthStackCallback__failedProvider_accessor_storage;
    var AuthStackCallback_1;
    /**
     * Wording for a failed sign-in, keyed by the code the backend puts on the callback URL.
     *
     * The backend deliberately sends no message text — free text in a query string that this page then
     * renders would let anyone put their own words on the application's own domain, and a sign-in
     * failure screen is where that would be most convincing. So the code carries the meaning and the
     * copy lives here. `authstack/spec/openapi.yaml` holds the canonical wording for both sides.
     */
    const FAILURE_COPY = {
        // The identity could not be proven. Nothing is wrong technically, and retrying the same
        // provider refuses again.
        email_unverified: 'Seems we are not able to verify your email. Try a different provider or email identity.',
        email_unverified_action_required: 'We could not confirm a verified email address on that account. '
            + 'Add and verify a primary email address there, then try again — or use a different provider.',
        // The flow itself broke. Starting over is the right move, and usually works.
        token_invalid: 'This sign-in link has expired. Please start again.',
        state_replayed: 'This sign-in link has already been used. Please start again.',
        csrf_missing: 'We could not confirm this sign-in started in this browser. Please start again.',
        csrf_invalid: 'We could not confirm this sign-in started in this browser. Please start again.',
        provider_unknown: 'That sign-in option is no longer available. Please choose another.',
        provider_error: 'Sign-in could not be completed. Please try again.',
        // The account exists and the identity is proven, but an admin has locked it. Retrying does
        // not help — this reads like a refusal, not a broken flow.
        user_locked: 'This account has been locked. Contact support for help.',
    };
    /** Codes where the identity was refused rather than the flow breaking. They read differently and
     *  hosts style them differently, so they carry their own modifier class. */
    const REFUSAL_CODES = new Set(['email_unverified', 'email_unverified_action_required', 'user_locked']);
    // Any code a newer backend adds still reaches a sensible screen rather than a blank one.
    const UNKNOWN_FAILURE = FAILURE_COPY.provider_error;
    let AuthStackCallback = AuthStackCallback_1 = class AuthStackCallback extends i$1 {
        constructor() {
            super(...arguments);
            _AuthStackCallback__status_accessor_storage.set(this, 'pending');
            _AuthStackCallback__error_accessor_storage.set(this, null);
            _AuthStackCallback__failureCode_accessor_storage.set(this, null);
            _AuthStackCallback__failedProvider_accessor_storage.set(this, null);
        }
        get _status() { return __classPrivateFieldGet(this, _AuthStackCallback__status_accessor_storage, "f"); }
        set _status(value) { __classPrivateFieldSet(this, _AuthStackCallback__status_accessor_storage, value, "f"); }
        get _error() { return __classPrivateFieldGet(this, _AuthStackCallback__error_accessor_storage, "f"); }
        set _error(value) { __classPrivateFieldSet(this, _AuthStackCallback__error_accessor_storage, value, "f"); }
        get _failureCode() { return __classPrivateFieldGet(this, _AuthStackCallback__failureCode_accessor_storage, "f"); }
        set _failureCode(value) { __classPrivateFieldSet(this, _AuthStackCallback__failureCode_accessor_storage, value, "f"); }
        get _failedProvider() { return __classPrivateFieldGet(this, _AuthStackCallback__failedProvider_accessor_storage, "f"); }
        set _failedProvider(value) { __classPrivateFieldSet(this, _AuthStackCallback__failedProvider_accessor_storage, value, "f"); }
        createRenderRoot() {
            return this;
        }
        async connectedCallback() {
            super.connectedCallback();
            await this.handleCallback();
        }
        /** Reads a callback parameter from the query string, falling back to the hash for hash routing. */
        static readParam(name) {
            const fromSearch = new URLSearchParams(window.location.search).get(name);
            if (fromSearch !== null)
                return fromSearch;
            const h = window.location.hash.slice(1);
            const q = h.indexOf('?');
            return new URLSearchParams(q >= 0 ? h.slice(q + 1) : h).get(name);
        }
        async handleCallback() {
            const config = getConfig();
            if (!config) {
                this._status = 'error';
                this._error = 'AuthStack.configure() has not been called.';
                return;
            }
            // A failure arrives in place of the nonce, so it is read first — the nonce-stripping below
            // would otherwise rewrite the hash and lose it. These parameters stay in the URL on purpose:
            // the code names nothing secret, and keeping it means a refresh re-renders the same screen
            // instead of falling through to "no authentication nonce found".
            const failure = AuthStackCallback_1.readParam('error');
            if (failure) {
                this._status = 'failed';
                this._failureCode = failure;
                this._failedProvider = AuthStackCallback_1.readParam('provider');
                return;
            }
            const nonce = AuthStackCallback_1.readParam('nonce');
            // Strip the nonce from the URL as early as possible to limit its exposure window.
            // The nonce is still briefly visible in browser history and any analytics fired
            // before connectedCallback runs (e.g. page-view beacons), but it cannot be
            // replayed: the server marks it consumed on the first /exchange call, so any
            // observer who captures the URL only sees a one-time token that is already spent.
            if (window.location.search.includes('nonce=')) {
                const params = new URLSearchParams(window.location.search);
                params.delete('nonce');
                const qs = params.toString();
                history.replaceState(null, '', window.location.pathname + (qs ? '?' + qs : ''));
            }
            else if (window.location.hash) {
                history.replaceState(null, '', window.location.pathname + window.location.search);
            }
            if (!nonce) {
                this._status = 'error';
                this._error = 'No authentication nonce found in URL.';
                return;
            }
            try {
                const result = await authManager.exchangeNonce(nonce);
                if (result.status === 'registration_required') {
                    // The server only returns email+name once — hand them to the register page via
                    // sessionStorage so it doesn't need to call /exchange again (which would find
                    // no email and throw). The register component consumes and deletes this entry.
                    sessionStorage.setItem(`authstack_reg:${nonce}`, JSON.stringify(result.info));
                    const regBase = config.redirects.register;
                    const regPath = regBase.includes('?')
                        ? `${regBase}&state=${encodeURIComponent(nonce)}`
                        : `${regBase}?state=${encodeURIComponent(nonce)}`;
                    navigate(regPath, config.mode);
                    return;
                }
                this._status = 'success';
                navigate(config.redirects.signedIn, config.mode);
            }
            catch (err) {
                this._status = 'error';
                this._error = err instanceof Error
                    ? err.message
                    : 'Authentication failed. Please try again.';
            }
        }
        handleProviderClick(e) {
            const config = getConfig();
            const providerId = e.currentTarget.dataset.provider;
            if (!config || !providerId)
                return;
            window.location.href = `${config.baseUrl}/oauth/login?provider=${encodeURIComponent(providerId)}`;
        }
        /**
         * The sign-in did not complete. Deliberately not the error state: for a refusal nothing went
         * wrong technically, and for the rest a reload of this page would only replay a spent token.
         * Either way the way forward is to start again, so this offers the configured providers.
         */
        renderFailure() {
            const config = getConfig();
            const message = (this._failureCode && FAILURE_COPY[this._failureCode]) ?? UNKNOWN_FAILURE;
            // A refusal and a broken flow read differently, so hosts get separate hooks for them.
            const modifier = this._failureCode && REFUSAL_CODES.has(this._failureCode)
                ? 'authstack-callback--refused'
                : 'authstack-callback--failed';
            // Dividers are layout hints, and magic-link needs a form this screen does not host — the
            // way back to sign-in covers it.
            const providers = config.signInItems.filter((item) => !('type' in item) && item.id !== 'magic-link' && item.id !== this._failedProvider);
            const retryable = this._failureCode === 'email_unverified_action_required';
            const refused = retryable
                ? config.signInItems.find((item) => !('type' in item) && item.id === this._failedProvider)
                : undefined;
            // These buttons carry authstack-sign-in__btn as well as their own hook: they start the same
            // flow as the ones on the sign-in page, so a host stylesheet already describes them and
            // does not have to describe them twice. The same reasoning as the magic-link submit button.
            const providerButton = (p, label, extra = '') => b `
            <button
                class="authstack-sign-in__btn authstack-callback__provider ${extra}"
                data-provider=${p.id}
                @click=${this.handleProviderClick}>
                <span class="authstack-sign-in__label">${label}</span>
            </button>
        `;
            return b `
            <div class="authstack-callback ${modifier}" role="alert">
                <p class="authstack-callback__message">${message}</p>
                ${refused
            ? providerButton(refused, `Try ${refused.label} again`, 'authstack-callback__provider--retry')
            : A}
                ${providers.length > 0
            ? b `
                        <div class="authstack-callback__alternatives">
                            ${providers.map(p => providerButton(p, p.label))}
                        </div>
                    `
            : A}
                <a class="authstack-callback__back" href=${config.redirects.signedOut ?? '/'}>
                    Back to sign in
                </a>
            </div>
        `;
        }
        render() {
            if (this._status === 'pending') {
                return b `
                <div class="authstack-callback authstack-callback--pending" aria-live="polite" aria-busy="true">
                    <span>Completing sign in…</span>
                </div>
            `;
            }
            if (this._status === 'failed') {
                return this.renderFailure();
            }
            if (this._status === 'error') {
                return b `
                <div class="authstack-callback authstack-callback--error" role="alert">
                    <span>${this._error}</span>
                </div>
            `;
            }
            return A;
        }
    };
    _AuthStackCallback__status_accessor_storage = new WeakMap();
    _AuthStackCallback__error_accessor_storage = new WeakMap();
    _AuthStackCallback__failureCode_accessor_storage = new WeakMap();
    _AuthStackCallback__failedProvider_accessor_storage = new WeakMap();
    __decorate([
        r()
    ], AuthStackCallback.prototype, "_status", null);
    __decorate([
        r()
    ], AuthStackCallback.prototype, "_error", null);
    __decorate([
        r()
    ], AuthStackCallback.prototype, "_failureCode", null);
    __decorate([
        r()
    ], AuthStackCallback.prototype, "_failedProvider", null);
    AuthStackCallback = AuthStackCallback_1 = __decorate([
        t$1('authstack-callback')
    ], AuthStackCallback);

    var _AuthStackRegister_noRedirect_accessor_storage, _AuthStackRegister__status_accessor_storage, _AuthStackRegister__email_accessor_storage, _AuthStackRegister__displayName_accessor_storage, _AuthStackRegister__error_accessor_storage, _AuthStackRegister__state_accessor_storage;
    let AuthStackRegister = class AuthStackRegister extends i$1 {
        constructor() {
            super(...arguments);
            _AuthStackRegister_noRedirect_accessor_storage.set(this, false);
            _AuthStackRegister__status_accessor_storage.set(this, 'loading');
            _AuthStackRegister__email_accessor_storage.set(this, '');
            _AuthStackRegister__displayName_accessor_storage.set(this, '');
            _AuthStackRegister__error_accessor_storage.set(this, null);
            _AuthStackRegister__state_accessor_storage.set(this, '');
            this._onPageShow = (e) => {
                if (e.persisted && !this.noRedirect)
                    redirectIfSignedIn();
            };
        }
        get noRedirect() { return __classPrivateFieldGet(this, _AuthStackRegister_noRedirect_accessor_storage, "f"); }
        set noRedirect(value) { __classPrivateFieldSet(this, _AuthStackRegister_noRedirect_accessor_storage, value, "f"); }
        get _status() { return __classPrivateFieldGet(this, _AuthStackRegister__status_accessor_storage, "f"); }
        set _status(value) { __classPrivateFieldSet(this, _AuthStackRegister__status_accessor_storage, value, "f"); }
        get _email() { return __classPrivateFieldGet(this, _AuthStackRegister__email_accessor_storage, "f"); }
        set _email(value) { __classPrivateFieldSet(this, _AuthStackRegister__email_accessor_storage, value, "f"); }
        get _displayName() { return __classPrivateFieldGet(this, _AuthStackRegister__displayName_accessor_storage, "f"); }
        set _displayName(value) { __classPrivateFieldSet(this, _AuthStackRegister__displayName_accessor_storage, value, "f"); }
        get _error() { return __classPrivateFieldGet(this, _AuthStackRegister__error_accessor_storage, "f"); }
        set _error(value) { __classPrivateFieldSet(this, _AuthStackRegister__error_accessor_storage, value, "f"); }
        get _state() { return __classPrivateFieldGet(this, _AuthStackRegister__state_accessor_storage, "f"); }
        set _state(value) { __classPrivateFieldSet(this, _AuthStackRegister__state_accessor_storage, value, "f"); }
        createRenderRoot() {
            return this;
        }
        async connectedCallback() {
            super.connectedCallback();
            if (!this.noRedirect)
                redirectIfSignedIn();
            window.addEventListener('pageshow', this._onPageShow);
            const config = getConfig();
            if (!config) {
                this._status = 'error';
                this._error = 'AuthStack.configure() has not been called.';
                return;
            }
            const urlNonce = new URLSearchParams(window.location.search).get('state')
                ?? (() => {
                    const h = window.location.hash.slice(1);
                    const q = h.indexOf('?');
                    return new URLSearchParams(q >= 0 ? h.slice(q + 1) : h).get('state');
                })();
            if (window.location.search.includes('state=')) {
                const params = new URLSearchParams(window.location.search);
                params.delete('state');
                const qs = params.toString();
                history.replaceState(null, '', window.location.pathname + (qs ? '?' + qs : ''));
            }
            else if (window.location.hash.includes('state=')) {
                const hashContent = window.location.hash.slice(1);
                const q = hashContent.indexOf('?');
                if (q >= 0) {
                    const hashParams = new URLSearchParams(hashContent.slice(q + 1));
                    hashParams.delete('state');
                    const newHash = hashContent.slice(0, q) + (hashParams.toString() ? '?' + hashParams.toString() : '');
                    history.replaceState(null, '', window.location.pathname + window.location.search + '#' + newHash);
                }
            }
            // On a page refresh the URL nonce is gone (stripped above on first load).
            // Fall back to the nonce saved in sessionStorage so the form survives a refresh.
            const nonce = urlNonce ?? sessionStorage.getItem('authstack_reg_nonce');
            if (!nonce) {
                navigate(config.redirects.signedOut ?? '/', config.mode);
                return;
            }
            this._state = nonce;
            // Persist the nonce so a page refresh can recover it.
            if (urlNonce)
                sessionStorage.setItem('authstack_reg_nonce', nonce);
            // authstack-callback stores email+name here before navigating — the server only
            // returns them on the first /exchange call, so we consume the cache instead of
            // making a second call that would come back with no email.
            const cached = sessionStorage.getItem(`authstack_reg:${nonce}`);
            sessionStorage.removeItem(`authstack_reg:${nonce}`);
            if (cached) {
                try {
                    const info = JSON.parse(cached);
                    this._email = info.email;
                    this._displayName = info.name ?? '';
                    // Persist email+name so a page refresh can restore the form.
                    sessionStorage.setItem('authstack_reg_info', cached);
                    this._status = 'ready';
                    return;
                }
                catch { /* malformed entry — fall through */ }
            }
            // On a page refresh the one-time cache above is gone; use the persisted copy.
            const persisted = sessionStorage.getItem('authstack_reg_info');
            if (persisted) {
                try {
                    const info = JSON.parse(persisted);
                    this._email = info.email;
                    this._displayName = info.name ?? '';
                    this._status = 'ready';
                    return;
                }
                catch { /* malformed — fall through to server call */ }
            }
            try {
                const info = await authManager.getRegistrationInfo(nonce);
                this._email = info.email;
                this._displayName = info.name ?? '';
                sessionStorage.setItem('authstack_reg_info', JSON.stringify(info));
                this._status = 'ready';
            }
            catch (err) {
                this._status = 'error';
                this._error = err instanceof Error ? err.message : 'Registration link has expired. Please sign in again.';
            }
        }
        disconnectedCallback() {
            super.disconnectedCallback();
            window.removeEventListener('pageshow', this._onPageShow);
        }
        async handleSubmit(e) {
            e.preventDefault();
            const displayName = this._displayName.trim();
            if (!displayName)
                return;
            const config = getConfig();
            this._status = 'submitting';
            this._error = null;
            try {
                await authManager.register(this._state, displayName);
                sessionStorage.removeItem('authstack_reg_nonce');
                sessionStorage.removeItem('authstack_reg_info');
                navigate(config.redirects.registered, config.mode);
            }
            catch (err) {
                this._status = 'ready';
                this._error = err instanceof Error ? err.message : 'Registration failed. Please try again.';
            }
        }
        render() {
            if (this._status === 'loading') {
                return b `
                <div class="authstack-register authstack-register--loading" aria-live="polite" aria-busy="true">
                    <span>Loading…</span>
                </div>
            `;
            }
            if (this._status === 'error') {
                return b `
                <div class="authstack-register authstack-register--error" role="alert">
                    <span>${this._error}</span>
                    <a class="authstack-register__back" href="/">Back to sign in</a>
                </div>
            `;
            }
            const isSubmitting = this._status === 'submitting';
            // Resolve labels from registerItems config, falling back to the built-in defaults
            const items = getConfig()?.registerItems;
            const labelEmail = items?.find(i => i.id === 'email')?.label ?? 'Email';
            const labelName = items?.find(i => i.id === 'name')?.label ?? 'Display name';
            const labelSubmit = items?.find(i => i.id === 'submit')?.label ?? 'Create account';
            return b `
            <form class="authstack-register" @submit=${this.handleSubmit} novalidate>
                <div class="authstack-register__field">
                    <label class="authstack-register__label" for="authstack-register-email">${labelEmail}</label>
                    <input
                        id="authstack-register-email"
                        class="authstack-register__input authstack-register__input--email"
                        type="email"
                        .value=${this._email}
                        disabled
                        aria-readonly="true" />
                </div>
                <div class="authstack-register__field">
                    <label class="authstack-register__label" for="authstack-register-name">${labelName}</label>
                    <input
                        id="authstack-register-name"
                        class="authstack-register__input authstack-register__input--name"
                        type="text"
                        .value=${this._displayName}
                        @input=${(e) => { this._displayName = e.target.value; }}
                        ?disabled=${isSubmitting}
                        required
                        autocomplete="name" />
                </div>
                ${this._error ? b `<div class="authstack-register__error" role="alert">${this._error}</div>` : A}
                <button
                    class="authstack-register__submit"
                    type="submit"
                    ?disabled=${isSubmitting || !this._displayName.trim()}
                    aria-busy=${isSubmitting ? 'true' : 'false'}>
                    ${isSubmitting
            ? b `<span class="authstack-register__spinner" aria-hidden="true"></span>`
            : A}
                    ${labelSubmit}
                </button>
            </form>
        `;
        }
    };
    _AuthStackRegister_noRedirect_accessor_storage = new WeakMap();
    _AuthStackRegister__status_accessor_storage = new WeakMap();
    _AuthStackRegister__email_accessor_storage = new WeakMap();
    _AuthStackRegister__displayName_accessor_storage = new WeakMap();
    _AuthStackRegister__error_accessor_storage = new WeakMap();
    _AuthStackRegister__state_accessor_storage = new WeakMap();
    __decorate([
        n({ type: Boolean, attribute: 'no-redirect' })
    ], AuthStackRegister.prototype, "noRedirect", null);
    __decorate([
        r()
    ], AuthStackRegister.prototype, "_status", null);
    __decorate([
        r()
    ], AuthStackRegister.prototype, "_email", null);
    __decorate([
        r()
    ], AuthStackRegister.prototype, "_displayName", null);
    __decorate([
        r()
    ], AuthStackRegister.prototype, "_error", null);
    __decorate([
        r()
    ], AuthStackRegister.prototype, "_state", null);
    AuthStackRegister = __decorate([
        t$1('authstack-register')
    ], AuthStackRegister);

    var _AuthStackAdminOpen_label_accessor_storage;
    // A self-contained, self-styled button, unlike <authstack-sign-in> and friends: this is a
    // secondary launcher an app drops into its own admin chrome (a sidebar, a settings page), not
    // the app's primary UI, so it should not require the host to write CSS for it to look right.
    // Colour comes from currentColor and color-mix against it, the same technique the sign-in
    // credit uses: it reads correctly whatever the host's text colour is, light or dark, with no
    // theme prop to set or detect. The mark keeps its fixed brand blue, as everywhere else it appears.
    const styles = i$4 `
    :host {
        display: block;
    }

    .btn {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        width: 100%;
        box-sizing: border-box;
        padding: 0.5rem 0.625rem;
        border-radius: 6px;
        border: 1px solid color-mix(in srgb, currentColor 20%, transparent);
        background: color-mix(in srgb, currentColor 6%, transparent);
        color: inherit;
        font: inherit;
        font-size: 0.8125rem;
        font-weight: 500;
        line-height: 1.2;
        text-decoration: none;
        cursor: pointer;
    }

    .btn:hover {
        background: color-mix(in srgb, currentColor 12%, transparent);
    }

    .btn:focus-visible {
        outline: 2px solid #0393cb;
        outline-offset: 2px;
    }

    .icon {
        flex: none;
        display: flex;
        width: 1rem;
        height: 1rem;
    }

    .icon svg {
        width: 100%;
        height: 100%;
    }

    .label {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }
`;
    /**
     * Opens the AuthStack admin area (`{baseUrl}/admin`) in a new tab. Renders nothing until
     * `configure()` has been called, since there is no `baseUrl` to link to before then.
     */
    let AuthStackAdminOpen = class AuthStackAdminOpen extends i$1 {
        constructor() {
            super(...arguments);
            _AuthStackAdminOpen_label_accessor_storage.set(this, 'AuthStack Admin');
        }
        get label() { return __classPrivateFieldGet(this, _AuthStackAdminOpen_label_accessor_storage, "f"); }
        set label(value) { __classPrivateFieldSet(this, _AuthStackAdminOpen_label_accessor_storage, value, "f"); }
        render() {
            const config = getConfig();
            if (!config)
                return b ``;
            return b `
            <a class="btn" href="${config.baseUrl}/admin" target="_blank" rel="noopener noreferrer">
                <span class="icon">${AUTHSTACK_MARK}</span>
                <span class="label">${this.label}</span>
            </a>
        `;
        }
    };
    _AuthStackAdminOpen_label_accessor_storage = new WeakMap();
    AuthStackAdminOpen.styles = styles;
    __decorate([
        n({ type: String })
    ], AuthStackAdminOpen.prototype, "label", null);
    AuthStackAdminOpen = __decorate([
        t$1('authstack-admin-open')
    ], AuthStackAdminOpen);

    const _g = globalThis;
    if (_g.AuthStack) {
        console.warn('[AuthStack] window.AuthStack is already defined — skipping registration. Check for duplicate script tags or a naming conflict.');
    }
    else {
        _g.AuthStack = { configure, getUser, redirectIfSignedIn, signOut, getConfig, authManager };
    }

})();
//# sourceMappingURL=authstack-ui.js.map
