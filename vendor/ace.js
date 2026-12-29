var gt={maxBufferSize:268435456,maxStorageBufferBindingSize:134217728,maxStorageBuffersPerShaderStage:8,maxComputeWorkgroupStorageSize:16384,maxComputeInvocationsPerWorkgroup:256,maxComputeWorkgroupSizeX:256,maxComputeWorkgroupsPerDimension:65535},Pt=["shader-f16","subgroups"],co=[];function lo(r){if(r.description!=="")return r.description;let e=[r.vendor,r.architecture,r.device].filter(t=>t!=="");return e.length>0?e.join(" "):"unnamed adapter"}var fo=Object.keys(gt);function Pa(r){let e=[];for(let t of fo){let n=gt[t],o=r[t];(o===void 0||o<n)&&e.push({limit:t,required:n,reported:o})}return e}function Da(r){return co.filter(e=>!r.has(e))}function Oa(r){return Pt.filter(e=>r.has(e))}function Ua(r){let e=r.reported===void 0?"not reported":String(r.reported);return`${r.limit}: ${e} (requires at least ${r.required})`}function po(r){let e=Da(r.features),t=Pa(r.limits),n=Object.fromEntries(fo.map(s=>[s,r.limits[s]])),o=[...e.map(s=>`Missing required WebGPU feature: ${s}`),...t.map(Ua)];return{supported:o.length===0,adapter:r.adapter,missingFeatures:e,limitDeficits:t,optionalFeatures:Oa(r.features),reportedLimits:n,reasons:o}}var x=class extends Error{code;constructor(e,t,n){super(t,n),this.name=new.target.name,this.code=e}};var $e=class extends x{constructor(e,t,n){super("UNSUPPORTED_TASK",`Task '${e}' is not supported: ${t}`,n)}},Xe=class extends x{constructor(e,t){super("WEBGPU_UNAVAILABLE",e,t)}},Re=class extends x{deficits;constructor(e,t,n){super("DEVICE_LIMIT_EXCEEDED",e,n),this.deficits=t}};function mo(r){return r.encoderHiddenSize!==void 0&&r.encoderHiddenSize!==r.hiddenSize}function Br(r){return r==="xl_turbo"||r==="xl_sft"||r==="xl_base"}function Fr(r){return r==="turbo"||r==="xl_turbo"}function Dt(r){return r==="base"||r==="xl_base"}function Ot(r,e){let t=mo(r);if(r.isTurbo)return t?"xl_turbo":"turbo";let n=(e??"").toLowerCase();return n.includes("sft")?t?"xl_sft":"sft":n.includes("base")||r.modelVersion==="base"?t?"xl_base":"base":(r.modelVersion==="sft",t?"xl_sft":"sft")}function Mr(r,e){let t=Ot(r,e);return{textToMusic:!0,lyrics:!0,repaint:!0,cover:!0,referenceAudio:!0,extract:Dt(t),lego:Dt(t),complete:Dt(t),lora:!0}}function Ye(r,e){switch(e){case"text2music":return r.textToMusic;case"repaint":return r.repaint;case"cover":case"cover-nofsq":return r.cover;case"extract":return r.extract;case"lego":return r.lego;case"complete":return r.complete;default:return!1}}var ho=["BOOL","U8","I8","F8_E5M2","F8_E4M3","I16","U16","F16","BF16","I32","U32","F32","F64","I64","U64"],Ga={BOOL:1,U8:1,I8:1,F8_E5M2:1,F8_E4M3:1,I16:2,U16:2,F16:2,BF16:2,I32:4,U32:4,F32:4,F64:8,I64:8,U64:8},za=new Set(ho);function Or(r){return typeof r=="string"&&za.has(r)}function _e(r){return Ga[r]}function J(r){let e=1;for(let t of r)e*=t;return e}var go=["BF16","F16","F32"];function Ur(r){return go.includes(r)}function ie(r,e){let t=e??new Float32Array(r.length);if(t.length<r.length)throw new x("INTERNAL_INVARIANT",`bf16ToFloat32 destination holds ${t.length} of ${r.length} values`);let n=new Uint32Array(t.buffer,t.byteOffset,r.length);for(let o=0;o<r.length;o+=1)n[o]=r[o]<<16;return t}function Ut(r,e){let t=e??new Float32Array(r.length);for(let n=0;n<r.length;n+=1){let o=r[n],s=o&32768?-1:1,a=o>>10&31,i=o&1023;t[n]=a===0?s*i*2**-24:a===31?i===0?s*Number.POSITIVE_INFINITY:Number.NaN:s*(1+i/1024)*2**(a-15)}return t}function Ze(r,e){let t=r.slice();if(e==="F32")return new Float32Array(t.buffer);if(e==="BF16")return ie(new Uint16Array(t.buffer));if(e==="F16")return Ut(new Uint16Array(t.buffer));throw new x("INVALID_CHECKPOINT",`Cannot read ${e} as f32`)}var Pr=65504;function Dr(r){let e=r>>>16&32768,t=r>>>23&255,n=r&8388607;if(t===255)return e|31744|(n===0?0:512);let o=t-127+15;if(o>=31)return e|31744;if(o<=0){if(o<-10)return e;let a=n|8388608,i=14-o,u=a>>>i,d=1<<i-1;return(a&d)!==0&&((a&d-1)!==0||(u&1)!==0)&&(u+=1),e|u}let s=o<<10|n>>>13;return(n&4096)!==0&&((n&4095)!==0||(s&1)!==0)&&(s+=1),e|s}function Gr(r,e){let t=e??new Uint16Array(r.length);if(t.length<r.length)throw new x("INTERNAL_INVARIANT",`bf16ToFloat16 destination holds ${t.length} of ${r.length} values`);let n=new Float32Array(1),o=new Uint32Array(n.buffer);for(let s=0;s<r.length;s+=1){let a=r[s]<<16;o[0]=a;let i=n[0];Number.isFinite(i)?(n[0]=Math.min(Math.max(i,-Pr),Pr),t[s]=Dr(o[0])):t[s]=Dr(a)}return t}var A=class extends x{constructor(e,t){super("INVALID_CHECKPOINT",e,t)}},Be=8,zr=64*1024*1024;function jr(r){let e=ArrayBuffer.isView(r)?new DataView(r.buffer,r.byteOffset,r.byteLength):new DataView(r);if(e.byteLength<Be)throw new A(`A safetensors file starts with ${Be} length bytes; got ${e.byteLength}`);let t=e.getBigUint64(0,!0);if(t===0n)throw new A("Safetensors header length is zero");if(t>BigInt(zr))throw new A(`Safetensors header claims ${t} bytes, above the ${zr}-byte limit`);return Number(t)}function Vr(r,e){if(typeof r!="object"||r===null||Array.isArray(r))throw new A(`${e} must be a JSON object`);return r}function Va(r){let e=Vr(r,"__metadata__"),t={};for(let[n,o]of Object.entries(e)){if(typeof o!="string")throw new A(`__metadata__.${n} must be a string`);t[n]=o}return Object.freeze(t)}function ja(r,e){if(!Array.isArray(r))throw new A(`Tensor ${e}: shape must be an array`);return r.map((t,n)=>{if(typeof t!="number"||!Number.isSafeInteger(t)||t<0)throw new A(`Tensor ${e}: shape[${n}] must be a non-negative integer, got ${String(t)}`);return t})}function Wa(r,e){if(!Array.isArray(r)||r.length!==2)throw new A(`Tensor ${e}: data_offsets must be a pair`);let[t,n]=r;for(let[o,s]of[["start",t],["end",n]])if(typeof s!="number"||!Number.isSafeInteger(s)||s<0)throw new A(`Tensor ${e}: data_offsets ${o} must be a non-negative integer`);if(n<t)throw new A(`Tensor ${e}: data_offsets end ${String(n)} precedes start ${String(t)}`);return[t,n]}function Wr(r,e={}){let t=typeof r=="string"?r:new TextDecoder("utf-8",{fatal:!0}).decode(r instanceof ArrayBuffer?new Uint8Array(r):new Uint8Array(r.buffer,r.byteOffset,r.byteLength)),n=typeof r=="string"?new TextEncoder().encode(r).byteLength:(r instanceof ArrayBuffer,r.byteLength),o;try{o=JSON.parse(t)}catch(l){throw new A("Safetensors header is not valid JSON",{cause:l})}let s=Vr(o,"Safetensors header"),a=Be+n,i=s.__metadata__===void 0?void 0:Va(s.__metadata__),u=new Map,d=0;for(let[l,f]of Object.entries(s)){if(l==="__metadata__")continue;let p=Vr(f,`Tensor ${l}`),m=p.dtype;if(!Or(m))throw new A(`Tensor ${l}: unknown dtype ${String(m)}`);let c=ja(p.shape,l),[h,w]=Wa(p.data_offsets,l),g=J(c)*_e(m);if(w-h!==g)throw new A(`Tensor ${l}: ${c.join("\xD7")} of ${m} needs ${g} bytes, header reserves ${w-h}`);if(e.fileByteLength!==void 0&&a+w>e.fileByteLength)throw new A(`Tensor ${l}: ends at byte ${a+w}, past the ${e.fileByteLength}-byte file`);u.set(l,{name:l,dtype:m,shape:c,byteStart:a+h,byteEnd:a+w,byteLength:w-h}),w>d&&(d=w)}return{headerByteLength:n,dataStart:a,metadata:i,tensors:u,payloadByteLength:d}}async function ee(r,e,t={}){let n=await r.readRange(e,0,Be,t.signal),o=jr(n),s=await r.readRange(e,Be,Be+o,t.signal);return Wr(s,{...t.fileByteLength===void 0?{}:{fileByteLength:t.fileByteLength}})}async function Je(r,e,t,n){return await r.readRange(e,t.byteStart,t.byteEnd,n)}function te(r,e={}){let t=e.maxGapBytes??0,n=e.maxRunBytes??Number.POSITIVE_INFINITY,o=[...r].sort((a,i)=>a.byteStart-i.byteStart),s=[];for(let a of o){let i=s.at(-1);i!==void 0&&a.byteStart-i.endExclusive<=t&&a.byteEnd-i.start<=n?(i.endExclusive=Math.max(i.endExclusive,a.byteEnd),i.tensors.push(a)):s.push({start:a.byteStart,endExclusive:a.byteEnd,tensors:[a]})}return s}function wo(r){if(typeof r!="object"||r===null||Array.isArray(r))throw new A("Shard index must be a JSON object");let e=r,t=e.weight_map;if(typeof t!="object"||t===null||Array.isArray(t))throw new A("Shard index is missing a weight_map object");let n=new Map,o=[],s=new Set;for(let[u,d]of Object.entries(t)){if(typeof d!="string"||d==="")throw new A(`weight_map.${u} must name a shard file`);n.set(u,d),s.has(d)||(s.add(d),o.push(d))}if(n.size===0)throw new A("Shard index weight_map is empty");let a,i=e.metadata;if(typeof i=="object"&&i!==null&&!Array.isArray(i)){let u=i.total_size;typeof u=="number"&&Number.isSafeInteger(u)&&u>=0&&(a=u)}return{totalByteLength:a,weightMap:n,shards:o}}var Q=class extends x{path;status;constructor(e,t,n){super("INVALID_CHECKPOINT",e,n),this.path=t.path,this.status=t.status}};function et(...r){return r.filter(e=>e!==void 0&&e!=="").map(e=>e.replace(/^\/+|\/+$/gu,"")).filter(e=>e!=="").join("/")}var Gt=class{id;rangeSupported;baseUrl;headers;doFetch;constructor(e){this.baseUrl=e.baseUrl.replace(/\/+$/u,""),this.id=e.id??this.baseUrl,this.headers=e.headers??{};let t=e.fetch;if(t!==void 0)this.doFetch=t;else{let n=globalThis.fetch;if(n===void 0)throw new Q("No fetch implementation is available",{path:""});this.doFetch=(o,s)=>n(o,s)}}url(e){return`${this.baseUrl}/${et(e)}`}async request(e,t,n){let o={...this.headers,...t.headers},s;try{s=await this.doFetch(this.url(e),{...t,headers:o,...n===void 0?{}:{signal:n}})}catch(a){throw new Q(`Could not fetch ${e}: ${String(a)}`,{path:e},{cause:a})}if(!s.ok)throw new Q(`Could not fetch ${e}: HTTP ${s.status}`,{path:e,status:s.status});return s}async readText(e,t){return await(await this.request(e,{},t)).text()}async readJson(e,t){let n=await this.readText(e,t);try{return JSON.parse(n)}catch(o){throw new Q(`${e} is not valid JSON`,{path:e},{cause:o})}}async readRange(e,t,n,o){if(!Number.isSafeInteger(t)||!Number.isSafeInteger(n)||t<0)throw new Q(`Invalid range [${t}, ${n}) for ${e}`,{path:e});if(n<=t)return new ArrayBuffer(0);let s=await this.request(e,{headers:{range:`bytes=${t}-${n-1}`}},o),a=await s.arrayBuffer();if(s.status===206){if(this.rangeSupported=!0,a.byteLength!==n-t)throw new Q(`${e}: asked for ${n-t} bytes, server returned ${a.byteLength}`,{path:e,status:s.status});return a}if(this.rangeSupported=!1,a.byteLength<n)throw new Q(`${e}: range [${t}, ${n}) exceeds the ${a.byteLength}-byte body`,{path:e,status:s.status});return a.slice(t,n)}async stat(e,t){let n=await this.request(e,{method:"HEAD"},t),o=n.headers.get("etag")??void 0,s=n.headers.get("x-linked-size"),a=n.headers.get("content-length"),i=s??a;if(i===null)throw new Q(`${e}: server reported no content length`,{path:e});let u=Number(i);if(!Number.isSafeInteger(u)||u<0)throw new Q(`${e}: unusable content length ${i}`,{path:e});return{path:e,byteLength:u,etag:o}}};var zt=class{entries=new Map;get(e){let t=this.entries.get(e);return Promise.resolve(t!==void 0?t.slice(0):void 0)}set(e,t){return this.entries.set(e,t.slice(0)),Promise.resolve()}delete(e){return this.entries.delete(e),Promise.resolve()}clear(){return this.entries.clear(),Promise.resolve()}keys(){return Promise.resolve(Array.from(this.entries.keys()))}},Vt=class{id;baseSource;cache;maxCacheableBytes;constructor(e,t={}){this.baseSource=e,this.id=e.id,this.cache=t.cache??new zt,this.maxCacheableBytes=t.maxCacheableBytes??Number.POSITIVE_INFINITY}textKey(e){return`${this.id}::txt::${e}`}rangeKey(e,t,n){return`${this.id}::rng::${e}@${t}-${n}`}async readText(e,t){let n=this.textKey(e);try{let s=await this.cache.get(n);if(s!==void 0)return new TextDecoder().decode(s)}catch{}let o=await this.baseSource.readText(e,t);try{let s=new TextEncoder().encode(o);await this.cache.set(n,s.buffer)}catch{}return o}async readJson(e,t){let n=await this.readText(e,t);return JSON.parse(n)}async readRange(e,t,n,o){let s=n-t,a=s<=this.maxCacheableBytes,i=this.rangeKey(e,t,n);if(a)try{let d=await this.cache.get(i);if(d!==void 0&&d.byteLength===s)return d}catch{}let u=await this.baseSource.readRange(e,t,n,o);if(a&&u.byteLength===s)try{await this.cache.set(i,u)}catch{}return u}async stat(e,t){return this.baseSource.stat(e,t)}};var _o="https://huggingface.co";function bo(r){return`hf:${et(r.repo,r.subdirectory)}@${r.revision}`}function Ue(r){let t=`${(r.endpoint??_o).replace(/\/+$/u,"")}/${r.repo}/resolve/${encodeURIComponent(r.revision)}`,n=r.subdirectory===void 0?t:`${t}/${et(r.subdirectory)}`;return new Gt({baseUrl:n,id:bo(r),...r.token===void 0?{}:{headers:{authorization:`Bearer ${r.token}`}},...r.fetch===void 0?{}:{fetch:r.fetch}})}function jt(r){return typeof r=="string"?JSON.stringify(r):typeof r=="object"&&r!==null?Array.isArray(r)?"an array":"an object":String(r)}function Ge(r,e){if(typeof r!="object"||r===null||Array.isArray(r))throw new A(`${e} must be a JSON object`);return r}function tt(r,e){let t=r[e];if(t!=null){if(typeof t!="number"||!Number.isSafeInteger(t))throw new A(`config.${e} must be an integer, got ${jt(t)}`);return t}}function qr(r,e,t){return tt(r,e)??t}function G(r,e,t){let n=qr(r,e,t);if(n<=0)throw new A(`config.${e} must be positive, got ${n}`);return n}function ue(r,e,t){let n=r[e];if(n==null)return t;if(typeof n!="number"||!Number.isFinite(n))throw new A(`config.${e} must be a number, got ${jt(n)}`);return n}function ce(r,e,t){let n=r[e];if(n==null)return t;if(typeof n!="boolean")throw new A(`config.${e} must be a boolean, got ${jt(n)}`);return n}function Fe(r,e,t){let n=r[e];if(n==null)return t;if(typeof n!="string")throw new A(`config.${e} must be a string, got ${jt(n)}`);return n}function yo(r,e,t){let n=r[e];if(n==null)return t;if(!Array.isArray(n))throw new A(`config.${e} must be an array`);return n.map((o,s)=>{if(typeof o!="number"||!Number.isSafeInteger(o))throw new A(`config.${e}[${s}] must be an integer`);return o})}function xo(r){return Array.from({length:r},(e,t)=>(t+1)%2===1?"sliding_attention":"full_attention")}function qa(r,e){let t=r.layer_types;if(t==null)return xo(e);if(!Array.isArray(t))throw new A("config.layer_types must be an array");let n=t;if(n.length!==e)throw new A(`config.layer_types has ${n.length} entries for ${e} layers`);return n.map((o,s)=>{if(o!=="full_attention"&&o!=="sliding_attention")throw new A(`config.layer_types[${s}] must be full_attention or sliding_attention, got ${String(o)}`);return o})}function Ha(r){let e=r.architectures;if(e==null)return[];if(!Array.isArray(e))throw new A("config.architectures must be an array");return e.map((t,n)=>{if(typeof t!="string")throw new A(`config.architectures[${n}] must be a string`);return t})}function Ee(r){let e=Ge(r,"ACE-Step config.json"),t=Fe(e,"model_type","acestep");if(t!=="acestep")throw new A(`config.model_type must be "acestep", got "${t}"`);let n=G(e,"num_hidden_layers",24),o=G(e,"num_attention_heads",16),s=G(e,"hidden_size",2048),a=ce(e,"use_sliding_window",!0),i=qr(e,"sliding_window",128);return{hiddenSize:s,intermediateSize:G(e,"intermediate_size",6144),numHiddenLayers:n,numAttentionHeads:o,numKeyValueHeads:G(e,"num_key_value_heads",o),headDim:G(e,"head_dim",Math.floor(s/o)),hiddenAct:Fe(e,"hidden_act","silu"),rmsNormEps:ue(e,"rms_norm_eps",1e-6),ropeTheta:ue(e,"rope_theta",1e6),ropeScaling:e.rope_scaling??null,attentionBias:ce(e,"attention_bias",!1),attentionDropout:ue(e,"attention_dropout",0),useSlidingWindow:a,slidingWindow:a?i:null,layerTypes:qa(e,n),maxPositionEmbeddings:G(e,"max_position_embeddings",32768),vocabSize:G(e,"vocab_size",64003),tieWordEmbeddings:ce(e,"tie_word_embeddings",!0),inChannels:G(e,"in_channels",192),patchSize:G(e,"patch_size",2),audioAcousticHiddenDim:G(e,"audio_acoustic_hidden_dim",64),poolWindowSize:G(e,"pool_window_size",5),textHiddenDim:G(e,"text_hidden_dim",1024),dataProportion:ue(e,"data_proportion",.5),timestepMu:ue(e,"timestep_mu",-.4),timestepSigma:ue(e,"timestep_sigma",1),fsqDim:G(e,"fsq_dim",2048),fsqInputLevels:yo(e,"fsq_input_levels",[8,8,8,5,5,5]),fsqInputNumQuantizers:G(e,"fsq_input_num_quantizers",1),numLyricEncoderHiddenLayers:G(e,"num_lyric_encoder_hidden_layers",8),timbreHiddenDim:G(e,"timbre_hidden_dim",64),numTimbreEncoderHiddenLayers:G(e,"num_timbre_encoder_hidden_layers",4),timbreFixFrame:G(e,"timbre_fix_frame",750),numAttentionPoolerHiddenLayers:G(e,"num_attention_pooler_hidden_layers",2),numAudioDecoderHiddenLayers:G(e,"num_audio_decoder_hidden_layers",24),modelType:t,modelVersion:e.model_version===void 0?void 0:Fe(e,"model_version",""),isTurbo:ce(e,"is_turbo",e.model_version==="turbo"),dtype:e.dtype===void 0?void 0:Fe(e,"dtype","bfloat16"),architectures:Ha(e),encoderHiddenSize:tt(e,"encoder_hidden_size"),encoderIntermediateSize:tt(e,"encoder_intermediate_size"),encoderNumAttentionHeads:tt(e,"encoder_num_attention_heads"),encoderNumKeyValueHeads:tt(e,"encoder_num_key_value_heads")}}function ze(r){return r.encoderHiddenSize??r.hiddenSize}var Y=class extends x{constructor(e,t){super("INVALID_CHECKPOINT",e,t)}},Ka=101010256,Qa=33639248,Xa=67324752,Ya=117853008,Za=101075792,Ja=1,ei=65535,ti=65535,Wt=4294967295;function rt(r,e,t){let n=r.getBigUint64(e,!0);if(n>BigInt(Number.MAX_SAFE_INTEGER))throw new Y(`${t} is ${n}, beyond exact integer range`);return Number(n)}function ri(r,e,t,n){let o=e,s=e+t;for(;o+4<=s;){let a=r.getUint16(o,!0),i=r.getUint16(o+2,!0);if(a!==Ja){o+=4+i;continue}let u=o+4,d={};return n.size&&(d.size=rt(r,u,"ZIP64 uncompressed size"),u+=8),n.compressedSize&&(d.compressedSize=rt(r,u,"ZIP64 compressed size"),u+=8),n.offset&&(d.offset=rt(r,u,"ZIP64 local header offset")),d}throw new Y("A ZIP entry declares ZIP64 values but carries no ZIP64 extra field")}function Ao(r){let e=new DataView(r.buffer,r.byteOffset,r.byteLength),t=Math.max(0,r.byteLength-ei-22),n=-1;for(let d=r.byteLength-22;d>=t;d-=1)if(e.getUint32(d,!0)===Ka){n=d;break}if(n<0)throw new Y("Not a ZIP archive: no end-of-central-directory record");let o=e.getUint16(n+10,!0),s=e.getUint32(n+16,!0);if(o===ti||s===Wt){if(n<20||e.getUint32(n-20,!0)!==Ya)throw new Y("ZIP fields are saturated but no ZIP64 locator is present");let d=rt(e,n-20+8,"ZIP64 directory record offset");if(e.getUint32(d,!0)!==Za)throw new Y("ZIP64 end-of-central-directory record is missing");o=rt(e,d+32,"ZIP64 entry count"),s=rt(e,d+48,"ZIP64 directory offset")}let a=new TextDecoder("utf-8",{fatal:!0}),i=new Map,u=s;for(let d=0;d<o;d+=1){if(e.getUint32(u,!0)!==Qa)throw new Y(`Corrupt ZIP central directory at entry ${d}`);let l=e.getUint16(u+10,!0),f=e.getUint32(u+20,!0),p=e.getUint32(u+24,!0),m=e.getUint16(u+28,!0),c=e.getUint16(u+30,!0),h=e.getUint16(u+32,!0),w=e.getUint32(u+42,!0),g=a.decode(r.subarray(u+46,u+46+m)),_={size:p===Wt,compressedSize:f===Wt,offset:w===Wt};if(_.size||_.compressedSize||_.offset){let E=ri(e,u+46+m,c,_);p=E.size??p,f=E.compressedSize??f,w=E.offset??w}if(e.getUint32(w,!0)!==Xa)throw new Y(`Corrupt ZIP local header for ${g}`);let b=e.getUint16(w+26,!0),y=e.getUint16(w+28,!0),k=w+30+b+y;i.set(g,{name:g,dataOffset:k,compressedSize:f,uncompressedSize:p,compressionMethod:l}),u+=46+m+c+h}return i}function qt(r,e){if(e.compressionMethod!==0)throw new Y(`ZIP entry ${e.name} uses compression method ${e.compressionMethod}; only stored entries are supported`);let t=e.dataOffset+e.compressedSize;if(t>r.byteLength)throw new Y(`ZIP entry ${e.name} runs past the end of the archive`);return r.subarray(e.dataOffset,t)}var re=class extends x{constructor(e,t){super("INVALID_CHECKPOINT",e,t)}},Hr=Symbol("pickle.mark");function ko(r){let e=new DataView(r.buffer,r.byteOffset,r.byteLength),t=new TextDecoder("utf-8",{fatal:!0}),n=[],o=new Map,s=0,a=f=>{throw new re(`${f} at byte ${s}`)},i=()=>{let f=n.pop();return f===void 0?a("Pickle stack underflow"):f===Hr?a("Unexpected mark on the pickle stack"):f},u=()=>{let f=[];for(;;){let p=n.pop();if(p===void 0)return a("No mark on the pickle stack");if(p===Hr)break;f.push(p)}return f.reverse()},d=()=>{let f=s;for(;s<r.length&&r[s]!==10;)s+=1;if(s>=r.length)return a("Unterminated pickle line");let p=t.decode(r.subarray(f,s));return s+=1,p},l=f=>{let p=t.decode(r.subarray(s,s+f));return s+=f,p};for(;s<r.length;){let f=r[s];switch(s+=1,f){case 128:s+=1;break;case 40:n.push(Hr);break;case 99:{let p=d(),m=d();n.push({kind:"global",module:p,name:m});break}case 113:o.set(e.getUint8(s),n.at(-1)),s+=1;break;case 114:o.set(e.getUint32(s,!0),n.at(-1)),s+=4;break;case 104:{let p=e.getUint8(s);if(s+=1,!o.has(p))return a(`Pickle memo miss for ${p}`);n.push(o.get(p));break}case 106:{let p=e.getUint32(s,!0);if(s+=4,!o.has(p))return a(`Pickle memo miss for ${p}`);n.push(o.get(p));break}case 88:{let p=e.getUint32(s,!0);s+=4,n.push(l(p));break}case 140:{let p=e.getUint8(s);s+=1,n.push(l(p));break}case 75:n.push(e.getUint8(s)),s+=1;break;case 77:n.push(e.getUint16(s,!0)),s+=2;break;case 74:n.push(e.getInt32(s,!0)),s+=4;break;case 138:{let p=e.getUint8(s);s+=1;let m=0n;for(let c=p-1;c>=0;c-=1)m=m<<8n|BigInt(r[s+c]);s+=p,n.push(m);break}case 78:n.push(null);break;case 136:n.push(!0);break;case 137:n.push(!1);break;case 41:n.push([]);break;case 116:n.push(u());break;case 133:n.push([i()]);break;case 134:{let p=i(),m=i();n.push([m,p]);break}case 135:{let p=i(),m=i(),c=i();n.push([c,m,p]);break}case 125:n.push({});break;case 93:n.push([]);break;case 81:n.push({kind:"persid",value:i()});break;case 82:{let p=i(),m=i();if(!Array.isArray(p))return a("REDUCE arguments must be a tuple");n.push({kind:"reduce",callable:m,args:p});break}case 117:{let p=u(),m=i();if(typeof m!="object"||m===null||Array.isArray(m))return a("SETITEMS target must be a dict");let c={...m};for(let h=0;h+1<p.length;h+=2){let w=p[h];if(typeof w!="string")return a("Dict keys must be strings");c[w]=p[h+1]}n.push(c);break}case 101:{let p=u(),m=i();if(!Array.isArray(m))return a("APPENDS target must be a list");let c=m;n.push([...c,...p]);break}case 98:{i();break}case 46:return i();default:return a(`Unsupported pickle opcode 0x${f.toString(16).padStart(2,"0")}`)}}return a("Pickle stream ended without STOP")}var ni={FloatStorage:"F32",DoubleStorage:"F64",HalfStorage:"F16",BFloat16Storage:"BF16",LongStorage:"I64",IntStorage:"I32",ShortStorage:"I16",CharStorage:"I8",ByteStorage:"U8",BoolStorage:"BOOL"};function So(r,e,t){if(typeof r!="object"||r===null||Array.isArray(r))return!1;let n=r;if(n.kind!=="reduce")return!1;let o=n.callable;if(typeof o!="object"||o===null||Array.isArray(o))return!1;let s=o;return s.kind==="global"&&s.module===e&&s.name===t}function oi(r){return r.args}function Eo(r,e){if(!Array.isArray(r))throw new re(`${e} must be a tuple`);return r.map(t=>{if(typeof t!="number"||!Number.isSafeInteger(t))throw new re(`${e} must contain integers`);return t})}function si(r){let e=new Array(r.length).fill(1);for(let t=r.length-2;t>=0;t-=1)e[t]=e[t+1]*r[t+1];return e}function ai(r){let e=oi(r);if(e.length<4)throw new re("_rebuild_tensor_v2 needs at least four arguments");let t=e[0];if(typeof t!="object"||t===null||Array.isArray(t)||t.kind!=="persid")throw new re("_rebuild_tensor_v2 expects a persistent-id storage");let n=t.value;if(!Array.isArray(n))throw new re("Unrecognized PyTorch storage descriptor");let o=n;if(o.length<3||o[0]!=="storage")throw new re("Unrecognized PyTorch storage descriptor");let s=o[1];if(typeof s!="object"||s===null||Array.isArray(s)||s.kind!=="global")throw new re("Storage descriptor is missing its class");let a=s.name,i=ni[a];if(i===void 0)throw new re(`Unsupported PyTorch storage class ${a}`);let u=o[2];if(typeof u!="string")throw new re("Storage key must be a string");let d=e[1];if(typeof d!="number"||!Number.isSafeInteger(d))throw new re("Tensor storage offset must be an integer");let l=Eo(e[2],"Tensor shape"),f=Eo(e[3],"Tensor strides");return{storageKey:u,dtype:i,storageOffset:d,shape:l,strides:f}}function ii(r){let e=new Map;if(So(r,"torch._utils","_rebuild_tensor_v2"))return e.set("",r),e;let t=(n,o)=>{if(So(n,"torch._utils","_rebuild_tensor_v2")){e.set(o,n);return}if(Array.isArray(n)){n.forEach((a,i)=>{t(a,o===""?String(i):`${o}.${i}`)});return}if(typeof n=="object"&&n!==null){let s=n;if(typeof s.kind=="string")return;for(let[a,i]of Object.entries(s))t(i,o===""?a:`${o}.${a}`)}};return t(r,""),e}function vo(r){let e=Ao(r),t;for(let a of e.keys())if(a.endsWith("/data.pkl")){t=a.slice(0,-9);break}if(t===void 0)throw new Y("Not a PyTorch archive: no data.pkl entry");let n=e.get(`${t}/byteorder`);if(n!==void 0){let a=new TextDecoder().decode(qt(r,n)).trim();if(a!=="little")throw new Y(`Archive is ${a}-endian; only little-endian is supported`)}let o=ko(qt(r,e.get(`${t}/data.pkl`))),s=new Map;for(let[a,i]of ii(o)){let u=ai(i),d=e.get(`${t}/data/${u.storageKey}`);if(d===void 0)throw new Y(`Archive is missing storage ${u.storageKey} for tensor "${a}"`);let l=si(u.shape);if(u.strides.length!==l.length||u.strides.some((h,w)=>h!==l[w]))throw new re(`Tensor "${a}" is not C-contiguous (strides ${u.strides.join(",")}); gathering is not implemented`);let f=_e(u.dtype),p=u.storageOffset*f,m=J(u.shape)*f,c=qt(r,d);if(p+m>c.byteLength)throw new Y(`Tensor "${a}" needs ${p+m} bytes from a ${c.byteLength}-byte storage`);s.set(a,{name:a,dtype:u.dtype,shape:u.shape,strides:u.strides,data:c.subarray(p,p+m)})}return s}async function Me(r,e,t={}){if(!Number.isSafeInteger(e)||e<=0)throw new x("INTERNAL_INVARIANT","Frames must be a positive integer");let n=t.path??"silence_latent.pt",o=await r.stat(n,t.signal);if(o.byteLength>16*1024*1024)throw new x("INVALID_CHECKPOINT",`${n} exceeds the 16 MiB silence-latent limit`);let s=await r.readRange(n,0,o.byteLength,t.signal);if(s.byteLength!==o.byteLength)throw new x("INVALID_CHECKPOINT",`${n} returned ${s.byteLength} bytes, expected ${o.byteLength}`);let a=vo(new Uint8Array(s)),i=a.get("");if(a.size!==1||i===void 0||i.dtype!=="F32"||i.shape.length!==3||i.shape[0]!==1||i.shape[1]!==64)throw new x("INVALID_CHECKPOINT",`${n} must contain one [1, 64, frames] f32 tensor`);let u=i.shape[2];if(u<=0||i.data.byteLength!==64*u*4)throw new x("INVALID_CHECKPOINT",`${n} has invalid silence-latent length`);let d=new DataView(i.data.buffer,i.data.byteOffset,i.data.byteLength),l=new Float32Array(e*64);for(let f=0;f<e;f+=1){let p=f%u,m=f*64;for(let c=0;c<64;c+=1)l[m+c]=d.getFloat32((c*u+p)*4,!0)}return l}async function Kr(r,e,t={}){let n=await Me(r,e,t),o=new Float32Array(e*128);for(let s=0;s<e;s+=1){let a=s*128,i=s*64;for(let u=0;u<64;u+=1)o[a+u]=n[i+u],o[a+64+u]=1}return o}function Qr(r){let e=[],t=1;for(let n of r)e.push(t),t*=n;return e}function Ht(r,e){let t=e.length,n=Qr(e),o=new Float32Array(r.length*t);for(let s=0;s<r.length;s+=1){let a=r[s];for(let i=0;i<t;i+=1){let u=e[i],d=Math.floor(a/n[i])%u;o[s*t+i]=2/(u-1)*d-1}}return o}function Kt(r){return r.reduce((e,t)=>e*t,1)}function Qt(r,e=64e3){let t=[];for(let n of r.matchAll(/<\|audio_code_(\d+)\|>/g))t.push(Math.max(0,Math.min(Number(n[1]),e-1)));return t}function Xt(r,e,t,n,o){let s=Math.ceil(e/n),a=s*n-e;if(o.length<a*t)throw new RangeError(`Padding needs ${a} silence frames, got ${o.length/t}`);let i=new Float32Array(s*n*t);return i.set(r.subarray(0,e*t)),i.set(o.subarray(0,a*t),e*t),{padded:i,tokens:s}}function me(r,e,t){if(r%2!==0)throw new Error(`RoPE head dimension must be even, got ${r}`);let n=r/2,o=e.length,s=new Float32Array(o*r),a=new Float32Array(o*r);for(let i=0;i<o;i+=1){let u=e[i],d=i*r;for(let l=0;l<n;l+=1){let f=Math.fround(1/Math.fround(t**(2*l/r))),p=Math.fround(u*f),m=Math.fround(Math.cos(p)),c=Math.fround(Math.sin(p));s[d+l]=m,s[d+l+n]=m,a[d+l]=c,a[d+l+n]=c}}return{cos:s,sin:a,positions:o,headDim:r}}var Xr=1e3,Yr=1e4;function wt(r,e,t=Xr,n=Yr){if(e%2!==0)throw new Error(`Timestep channels must be even, got ${e}`);let o=e/2,s=r.length,a=new Float32Array(s*e),i=Math.log(n),u=new Float32Array(o);for(let d=0;d<o;d+=1)u[d]=Math.fround(Math.exp(Math.fround(Math.fround(-i*d)/o)));for(let d=0;d<s;d+=1){let l=Math.fround(r[d]*t),f=d*e;for(let p=0;p<o;p+=1){let m=Math.fround(l*u[p]);a[f+p]=Math.fround(Math.cos(m)),a[f+o+p]=Math.fround(Math.sin(m))}}return a}var Zr=-34028234663852886e22;function _t(r){let{seqLen:e}=r,t=r.isCausal??!1,n=r.isSlidingWindow??!1,o=r.slidingWindow,s=r.paddingMask,a=new Float32Array(e*e);for(let i=0;i<e;i+=1)for(let u=0;u<e;u+=1){let d=i-u,l=!0;t&&d<0&&(l=!1),l&&n&&o!==void 0&&(l=t?d<=o:Math.abs(d)<=o),l&&s!==void 0&&s[u]===0&&(l=!1),a[i*e+u]=l?0:Zr}return a}function Yt(r,e){let t=r.length,n=t+e.length,o=new Uint32Array(n),s=0;for(let u=0;u<n;u+=1)(u<t?r[u]:e[u-t])!==0&&(o[s++]=u);let a=s;for(let u=0;u<n;u+=1)(u<t?r[u]:e[u-t])===0&&(o[a++]=u);let i=new Uint8Array(n);return i.fill(1,0,s),{order:o,mask:i}}var di="(?i:'s|'t|'re|'ve|'m|'ll|'d)|[^\\r\\n\\p{L}\\p{N}]?\\p{L}+|\\p{N}| ?[^\\s\\p{L}\\p{N}]+[\\r\\n]*|\\s*[\\r\\n]+|\\s+(?!\\S)|\\s+",No=/'(?:[sS]|[tT]|[rR][eE]|[vV][eE]|[mM]|[lL][lL]|[dD])|[^\r\n\p{L}\p{N}]?\p{L}+|\p{N}| ?[^\s\p{L}\p{N}]+[\r\n]*|\s*[\r\n]+|\s+(?!\S)|\s+/gu;function Z(r,e){if(typeof r!="object"||r===null||Array.isArray(r))throw new Error(`${e} must be an object`);return r}function nt(r,e){if(!Array.isArray(r))throw new Error(`${e} must be an array`);return r}function ui(){let r=new Set;for(let n=33;n<=126;n+=1)r.add(n);for(let n=161;n<=172;n+=1)r.add(n);for(let n=174;n<=255;n+=1)r.add(n);let e=[],t=256;for(let n=0;n<256;n+=1)e.push(String.fromCodePoint(r.has(n)?n:t++));return e}var To=ui(),ci=new Map(To.map((r,e)=>[r,e])),li=new TextEncoder,Io=(r,e)=>`${r}\0${e}`,Pe=class r{endOfTextId;padTokenId;suffixId;vocab;merges;addedById=new Map;addedByContent=new Map;addedLengths=new Map;tokensById;cache=new Map;constructor(e){let t=Z(e,"tokenizer"),n=Z(t.normalizer,"normalizer"),o=Z(t.pre_tokenizer,"pre_tokenizer"),s=nt(o.pretokenizers,"pretokenizers"),a=Z(s[0],"Split pre-tokenizer"),i=Z(s[1],"ByteLevel pre-tokenizer"),u=Z(a.pattern,"Split pattern"),d=Z(t.model,"BPE model");if(n.type!=="NFC"||o.type!=="Sequence"||s.length!==2||a.type!=="Split"||u.Regex!==di||a.behavior!=="Isolated"||a.invert!==!1||i.type!=="ByteLevel"||i.add_prefix_space!==!1||i.use_regex!==!1||d.type!=="BPE"||d.dropout!==null||d.unk_token!==null||d.byte_fallback!==!1)throw new Error("Unsupported Qwen tokenizer configuration");let l=Z(t.post_processor,"post_processor"),f;if(l.type==="ByteLevel"&&l.add_prefix_space===!1)f=!1;else{let w=nt(l.processors,"post processors"),g=Z(w[0],"post ByteLevel processor"),_=Z(w[1],"TemplateProcessing"),b=nt(_.single,"single template"),y=Z(b[0],"single template input"),k=Z(y.Sequence,"single template sequence"),E=Z(b.at(-1),"single template suffix"),S=Z(E.SpecialToken,"single template special token");if(l.type!=="Sequence"||w.length!==2||g.type!=="ByteLevel"||g.add_prefix_space!==!1||_.type!=="TemplateProcessing"||b.length!==2||k.id!=="A"||S.id!=="<|endoftext|>")throw new Error("Unsupported Qwen tokenizer post-processor");f=!0}let p=Z(d.vocab,"BPE vocabulary");this.vocab=new Map;for(let[w,g]of Object.entries(p)){if(!Number.isSafeInteger(g)||g<0)throw new Error(`Invalid token id for ${w}`);this.vocab.set(w,g)}this.merges=new Map;for(let[w,g]of nt(d.merges,"BPE merges").entries()){let _=nt(g,`BPE merge ${w}`);if(_.length!==2||typeof _[0]!="string"||typeof _[1]!="string")throw new Error(`Invalid BPE merge ${w}`);this.merges.set(Io(_[0],_[1]),w)}let m=nt(t.added_tokens,"added_tokens").map((w,g)=>{let _=Z(w,`added token ${g}`);if(typeof _.content!="string"||!Number.isSafeInteger(_.id)||typeof _.special!="boolean"||_.normalized!==!1||_.single_word!==!1||_.lstrip!==!1||_.rstrip!==!1)throw new Error(`Unsupported added token ${g}`);return _}),c=new Map;for(let w of m){this.addedById.set(w.id,w),this.addedByContent.set(w.content,w);let g=w.content[0]??"";c.set(g,(c.get(g)??new Set).add(w.content.length))}for(let[w,g]of c)this.addedLengths.set(w,[...g].sort((_,b)=>b-_));let h=this.addedByContent.get("<|endoftext|>");if(h===void 0)throw new Error("Missing <|endoftext|> token");this.endOfTextId=h.id,this.padTokenId=h.id,this.suffixId=f?h.id:void 0}tokenId(e){return this.addedByContent.get(e)?.id??this.vocab.get(e)}addedAt(e,t){let n=this.addedLengths.get(e[t]??"");if(n!==void 0)for(let o of n){let s=this.addedByContent.get(e.slice(t,t+o));if(s!==void 0)return s}}static async fromSource(e,t){return new r(await e.readJson("tokenizer.json",t))}encode(e,t){if(t!==void 0&&(!Number.isSafeInteger(t)||t<1))throw new Error("maxLength must be a positive integer");let n=[],o=0;for(let s=0;s<e.length;s+=1){let a=this.addedAt(e,s);a!==void 0&&(s>o&&this.encodeOrdinary(e.slice(o,s),n),n.push(a.id),o=s+a.content.length,s=o-1)}return o<e.length&&this.encodeOrdinary(e.slice(o),n),this.suffixId===void 0?(t!==void 0&&n.length>t&&(n.length=t),n):(t!==void 0&&n.length>=t&&(n.length=t-1),n.push(this.suffixId),n)}decode(e){if(this.tokensById===void 0){this.tokensById=[];for(let[a,i]of this.vocab)this.tokensById[i]=a}let t=new TextDecoder("utf-8",{fatal:!1}),n="",o=[],s=()=>{o.length>0&&(n+=t.decode(Uint8Array.from(o))),o=[]};for(let a=0;a<e.length;a+=1){let i=e[a],u=this.addedById.get(i);if(u!==void 0){s(),n+=u.content;continue}let d=this.tokensById[i];if(d===void 0)throw new Error(`Token ${i} is not in the vocabulary`);for(let l of d){let f=ci.get(l);if(f===void 0)throw new Error(`Token ${i} holds a non-byte symbol`);o.push(f)}}return s(),n}encodeOrdinary(e,t){let n=e.normalize("NFC");No.lastIndex=0;for(let o of n.matchAll(No)){let s=li.encode(o[0]),a="";for(let i of s)a+=To[i];t.push(...this.encodePiece(a))}}encodePiece(e){let t=this.cache.get(e);if(t!==void 0)return t;let n=Array.from(e);for(;n.length>1;){let s=1/0,a=-1;for(let i=0;i<n.length-1;i+=1){let u=this.merges.get(Io(n[i],n[i+1]));u!==void 0&&u<s&&(s=u,a=i)}if(a<0)break;n.splice(a,2,n[a]+n[a+1])}let o=n.map(s=>{let a=this.vocab.get(s);if(a===void 0)throw new Error(`Token ${JSON.stringify(s)} missing from vocabulary`);return a});return this.cache.size>=4096&&this.cache.clear(),this.cache.set(e,o),o}};function Zt(r){let e=r.bpm===void 0||r.bpm===0||r.bpm===""?"N/A":r.bpm,t=r.keyscale?.trim()?r.keyscale:"N/A",n=r.timesignature?.trim()&&r.timesignature!=="N/A"?r.timesignature:"N/A",o=Math.trunc(r.durationSeconds??30);return`- bpm: ${e}
- timesignature: ${n}
- keyscale: ${t}
- duration: ${o} seconds
`}function Jt(r,e){let t=e.instruction??"Fill the audio semantic mask based on the given conditions:",o=`# Instruction
${t.endsWith(":")?t:`${t}:`}

# Caption
${e.caption}

# Metas
${e.metas}<|endoftext|>
`,s=`# Languages
${e.language}

# Lyric
${e.lyrics}<|endoftext|>`;return{prompt:o,lyrics:s,promptIds:r.encode(o,256),lyricIds:r.encode(s,2048)}}var Jr="Generate audio semantic tokens based on the given conditions:",ot="NO USER INPUT",en=`<think>

</think>`;function tn(r){let e=r?.trim()??"";return e!==""&&e!==ot}function bt(r,e){return`<|im_start|>system
${r}<|im_end|>
<|im_start|>user
${e}<|im_end|>
<|im_start|>assistant
`}var rn=`# Instruction
${Jr}

`,Lo=(r,e)=>`# Caption
${r}

# Lyric
${e}
`;function er(r,e){return bt(rn,Lo(r,e))}function tr(r,e,t){return`${bt(rn,Lo(r,e))}${t}

`}function rr(r){let e=tn(r)?r:ot;return`${bt(rn,e)}${en}

`}function nr(r,e,t,n){for(let o=0;o<r.length;o+=1){if(n!==void 0&&!n(o)){r[o]=Number.NEGATIVE_INFINITY;continue}let s=e[o],a=s+t*(r[o]-s);r[o]=Number.isNaN(a)?Number.NEGATIVE_INFINITY:a}return r}function nn(r,e,t){if(t===1)return r;let n=new Set;for(let o=0;o<e.length;o+=1){let s=e[o];if(n.has(s))continue;n.add(s);let a=r[s];r[s]=a<0?a*t:a/t}return r}function on(r,e){if(e===void 0||e<=0||e>=r.length)return r;let t=Float32Array.from(r).sort().at(-e);for(let n=0;n<r.length;n+=1)r[n]<t&&(r[n]=Number.NEGATIVE_INFINITY);return r}function sn(r,e){if(e===void 0||!(e>0&&e<1))return r;let t=Array.from(r.keys()).sort((i,u)=>r[u]-r[i]||i-u),n=r[t[0]],o=0;for(let i of t)o+=Math.exp(r[i]-n);let s=0,a=!1;for(let i of t){let u=a;s+=Math.exp(r[i]-n)/o,a=s>e,u&&(r[i]=Number.NEGATIVE_INFINITY)}return r}function an(r,e,t){let n=0;for(let u=1;u<r.length;u+=1)r[u]>r[n]&&(n=u);if(e<=0)return n;let o=r[n],s=0,a=new Float64Array(r.length);for(let u=0;u<r.length;u+=1){let d=Math.exp((r[u]-o)/e);a[u]=d,s+=d}let i=t()*s;for(let u=0;u<a.length;u+=1)if(i-=a[u],i<0)return u;return n}function or(r,e,t,n){return nn(r,e,t.repetitionPenalty??1),on(r,t.topK),sn(r,t.topP),an(r,t.temperature,n)}function sr(r){let e=r>>>0;return()=>{e=e+2654435769>>>0;let t=e;return t=Math.imul(t^t>>>16,2246822507)>>>0,t=Math.imul(t^t>>>13,3266489909)>>>0,t=(t^t>>>16)>>>0,t/4294967296}}var ar=[30,300],ir=[10,600],ln=[2,3,4,6],fn=["ar","az","bg","bn","ca","cs","da","de","el","en","es","fa","fi","fr","he","hi","hr","ht","hu","id","is","it","ja","ko","la","lt","ms","ne","nl","no","pa","pl","pt","ro","ru","sa","sk","sr","sv","sw","ta","te","th","tl","tr","uk","ur","vi","yue","zh","unknown"],pn=["A","B","C","D","E","F","G"].flatMap(r=>["","#","b","\u266F","\u266D"].flatMap(e=>["major","minor"].map(t=>`${r}${e} ${t}`))),mn=64e3,dn={thinkTag:"<think>",newlineAfterThink:`
`,bpmName:"bpm:",captionName:"caption:",durationName:"duration:",keyscaleName:"keyscale:",languageName:"language:",timesigName:"timesignature:",thinkEndTag:"</think>"},Co=["bpm","caption","duration","keyscale","language","timesignature"],fi={bpm:"bpmName",caption:"captionName",duration:"durationName",keyscale:"keyscaleName",language:"languageName",timesignature:"timesigName"},pi={duration:"durationValue",keyscale:"keyscaleValue",language:"languageValue",timesignature:"timesigValue"},un=r=>r.join(","),cn=class{tokenizer;digits;newline;backtick;eos;audioCodes=new Set;bpm;timesig;keyscale;language;durations=new Map;thinkEnd;single=new Map;constructor(e){this.tokenizer=e;let t=o=>{let a=e.encode(o).at(-1);if(a===void 0)throw new x("INVALID_CHECKPOINT",`${JSON.stringify(o)} has no tokens`);return a};this.digits=Array.from({length:10},(o,s)=>t(String(s))),this.newline=t(`
`),this.backtick=t("`");let n=e.tokenId("<|im_end|>");if(n===void 0)throw new x("INVALID_CHECKPOINT","The LM tokenizer lacks <|im_end|>");this.eos=n;for(let o=0;o<mn;o+=1){let s=e.tokenId(`<|audio_code_${o}|>`);s!==void 0&&this.audioCodes.add(s)}this.bpm=this.numericTree(ar[0],ar[1],"bpm"),this.timesig=this.tree(ln.map(String),"timesignature"),this.keyscale=this.tree(pn,"keyscale",o=>/^[A-G]/iu.test(e.decode([o]).trimStart())),this.language=this.tree(fn,"language"),this.thinkEnd=e.encode("</think>")}durationTree(e){let t=this.durations.get(e);return t===void 0&&(t=this.numericTree(ir[0],e,"duration"),this.durations.set(e,t)),t}numericTree(e,t,n){return this.tree(Array.from({length:t-e+1},(o,s)=>String(e+s)),n)}tree(e,t,n=()=>!0){let o=this.tokenizer.encode(`${t}:`),s=new Map;for(let a of e){let i=this.tokenizer.encode(`${t}: ${a}`);if(i.length<o.length||o.some((d,l)=>i[l]!==d))continue;let u=i.slice(o.length);if(!(u.length===0||!n(u[0])))for(let d=0;d<=u.length;d+=1){let l=un(u.slice(0,d)),f=s.get(l)??new Set;f.add(d<u.length?u[d]:this.newline),s.set(l,f)}}return s}singleToken(e){let t=this.single.get(e);if(t===void 0){let n=this.tokenizer.encode(e);t=n.length===1?n[0]??null:null,this.single.set(e,t)}return t??void 0}},$o=new WeakMap,Ve=class{tokenizer;options;vocabulary;next=new Map;targetCodes;state="thinkTag";position=0;accumulatedValue="";accumulatedIds=[];captionAfterNewline=!1;captionTokens=0;captionEnding=!1;pendingFieldName="";queue=[];currentUserField;codesCount=0;constructor(e,t){this.tokenizer=e,this.options=t;let n=$o.get(e);n===void 0&&(n=new cn(e),$o.set(e,n)),this.vocabulary=n;let o=t.targetDuration;this.targetCodes=o!==void 0&&o>0?Math.trunc(o*5):void 0;let s=(a,i)=>{this.next.set(a,i)};s("thinkTag","newlineAfterThink"),s("newlineAfterThink","bpmName"),s("thinkEndTag","codes"),s("codes","completed"),s("bpmName","bpmValue"),s("bpmValue",this.fieldAfter("bpm")),t.skipCaption!==!0&&(s("captionName","captionValue"),s("captionValue",this.fieldAfter("caption"))),s("durationName","durationValue"),s("durationValue",this.fieldAfter("duration")),s("keyscaleName","keyscaleValue"),s("keyscaleValue",this.fieldAfter("keyscale")),t.skipLanguage!==!0&&(s("languageName","languageValue"),s("languageValue",this.fieldAfter("language"))),s("timesigName","timesigValue"),s("timesigValue","thinkEndTag")}get codes(){return this.codesCount}get cfgValid(){if(this.state!=="codes")return;let{audioCodes:e,eos:t}=this.vocabulary;return n=>n===t||e.has(n)}fieldAfter(e){for(let t of Co.slice(Co.indexOf(e)+1))if(!(t==="caption"&&this.options.skipCaption===!0)&&!(t==="language"&&this.options.skipLanguage===!0))return fi[t];return"thinkEndTag"}transition(){let e=this.next.get(this.state);e!==void 0&&(this.state=e,this.resetField(),this.captionAfterNewline=!1,this.captionTokens=0,this.captionEnding=!1,this.pendingFieldName="")}resetField(){this.position=0,this.accumulatedValue="",this.accumulatedIds=[]}decode(e){return this.tokenizer.decode([e])}apply(e,t){if(this.state!=="completed"){if(this.options.phase==="codes"&&this.state==="thinkTag"&&this.contains(t)&&(this.state="codes",this.codesCount=0),this.state==="codes"){let{audioCodes:n,eos:o}=this.vocabulary;for(let s=0;s<e.length;s+=1)s!==o&&!n.has(s)&&(e[s]=Number.NEGATIVE_INFINITY);this.targetCodes!==void 0&&(this.codesCount<this.targetCodes?e[o]=Number.NEGATIVE_INFINITY:ae(e,[o]));return}this.processSequence(e,t)}}contains(e){let t=this.vocabulary.thinkEnd;if(t.length===0)return!1;for(let n=0;n+t.length<=e.length;n+=1)if(t.every((o,s)=>e[n+s]===o))return!0;return!1}fixedStringTokens(e){let t=Array.from(e).slice(this.position).join("");if(t==="")return[];let n=Array.from(t);for(let s=n.length;s>0;s-=1){let a=this.vocabulary.singleToken(n.slice(0,s).join(""));if(a!==void 0)return[a]}let o=new Map;for(let s=1;s<Math.min(n.length+1,20);s+=1){let a=n.slice(0,s).join(""),i=this.tokenizer.encode(a)[0];if(i===void 0)continue;let u=this.decode(i).trimStart().toLowerCase(),d=a.trimStart().toLowerCase();(u.startsWith(d)||d.startsWith(u))&&(!o.has(i)||s>o.get(i))&&o.set(i,s)}return[...o].sort((s,a)=>a[1]-s[1]).map(([s])=>s)}inject(e,t){let n=this.options.userMetadata?.[e];if(n===void 0)return!1;let o=this.tokenizer.encode(` ${n}
`);return o.length===0?!1:(this.queue=o,this.currentUserField=e,ae(t,[o[0]]),!0)}treeTokens(e){return[...e.get(un(this.accumulatedIds))??[]]}complete(e){return e.get(un(this.accumulatedIds))?.has(this.vocabulary.newline)??!1}processSequence(e,t){let{newline:n,eos:o}=this.vocabulary;if(this.queue.length>0){ae(e,[this.queue[0]]);return}let s=dn[this.state];if(s!==void 0){let a=this.fixedStringTokens(s),i=this.state==="thinkEndTag"&&this.options.stopAtReasoning===!0;if(a.length>0){if(i&&Array.from(s).length-this.position<=10){ae(e,[o]);return}ae(e,a);return}if(i){ae(e,[o]);return}if(this.transition(),dn[this.state]!==void 0)return;e.fill(0),this.processSequence(e,t);return}switch(this.state){case"bpmValue":{if(this.accumulatedIds.length===0&&this.inject("bpm",e))return;ae(e,this.treeTokens(this.vocabulary.bpm));return}case"captionValue":{if(this.accumulatedValue===""&&this.inject("caption",e))return;if(this.captionAfterNewline){let a=this.decode(mi(e));if(this.captionAfterNewline=!1,a.length>0&&a[0]!==" "&&a[0]!=="	"){this.captionEnding=!0,this.pendingFieldName="";return}}if(this.captionEnding)return;e[this.vocabulary.backtick]=Number.NEGATIVE_INFINITY;for(let a of this.vocabulary.audioCodes)e[a]=Number.NEGATIVE_INFINITY;this.captionTokens>=512&&ae(e,[n]);return}case"durationValue":{if(this.accumulatedIds.length===0&&this.inject("duration",e))return;let a=this.options.targetDuration;if(a!==void 0){let i=String(Math.trunc(a)),u=this.accumulatedValue.length;ae(e,u<i.length?[this.vocabulary.digits[Number(i[u])]]:[n]);return}ae(e,this.treeTokens(this.vocabulary.durationTree(this.options.maxDuration??ir[1])));return}case"keyscaleValue":{if(this.accumulatedIds.length===0&&this.inject("keyscale",e))return;this.continueValue(e,this.vocabulary.keyscale,!0);return}case"languageValue":{if(this.accumulatedIds.length===0&&this.inject("language",e))return;if(this.accumulatedIds.length===0){let a=[...this.vocabulary.language.get("")??[]];if(a.length===0){ae(e,[n]);return}let i=a[0];for(let u of a)e[u]>e[i]&&(i=u);ae(e,[i]);return}this.continueValue(e,this.vocabulary.language,!0);return}case"timesigValue":{if(this.accumulatedIds.length===0&&this.inject("timesignature",e))return;this.continueValue(e,this.vocabulary.timesig,!1);return}default:return}}continueValue(e,t,n){let{newline:o}=this.vocabulary;if(this.complete(t)){ae(e,[o]);return}let s=this.treeTokens(t);ae(e,s.length>0||!n?s:[o])}update(e){if(this.state==="completed")return;if(this.state==="codes"){this.codesCount+=1;return}if(this.queue.length>0){if(this.queue.shift(),this.queue.length===0){let s=this.currentUserField;this.currentUserField=void 0,s!==void 0&&(this.state=this.fieldAfter(s),this.resetField())}return}let t=this.decode(e),{newline:n}=this.vocabulary,o=dn[this.state];if(o!==void 0){this.position+=Array.from(t).length,this.position>=Array.from(o).length&&(this.state==="thinkEndTag"&&this.options.stopAtReasoning===!0?(this.state="completed",this.resetField()):this.transition());return}switch(this.state){case"bpmValue":case"durationValue":case"timesigValue":e===n?this.transition():(this.accumulatedIds.push(e),/^\d+$/u.test(t.trim())&&(this.accumulatedValue+=t.trim()));return;case"keyscaleValue":case"languageValue":e===n?this.transition():(this.accumulatedIds.push(e),this.accumulatedValue+=t);return;case"captionValue":if(this.captionTokens+=1,this.accumulatedValue+=t,this.captionAfterNewline=t.includes(`
`),this.captionEnding&&(this.pendingFieldName+=t,t.includes(":"))){let s=this.pendingFieldName.trim().replace(/:+$/u,"").trim().toLowerCase(),a=pi[s];a!==void 0?(this.state=a,this.resetField(),this.captionEnding=!1,this.pendingFieldName=""):(this.captionEnding=!1,this.pendingFieldName="",this.transition())}return;default:return}}};function ae(r,e){let t=e.map(n=>r[n]);r.fill(Number.NEGATIVE_INFINITY),e.forEach((n,o)=>{r[n]=t[o]})}function mi(r){let e=0;for(let t=1;t<r.length;t+=1)r[t]>r[e]&&(e=t);return e}function _n(r){return r===""?r:r.split(`
`).map(e=>e.trim()).filter(e=>e!=="").join(" ")}var hi=/^\s*[+-]?\d+\s*$/u,je=r=>r.replace(/^\s+|\s+$/gu,"");function xt(r){let e=(r.match(/<\|audio_code_\d+\|>/gu)??[]).join(""),t=/<think>([\s\S]*?)<\/think>/u.exec(r)??/<reasoning>([\s\S]*?)<\/reasoning>/u.exec(r),n=t?.[1]===void 0?"":je(t[1]);n===""&&(n=je(r.includes("<|audio_code_")?r.split("<|audio_code_")[0]:r));let o={};if(n!==""){let s,a=[],i=()=>{if(s!==void 0&&a.length>0){let u=a.join(`
`);switch(s){case"bpm":case"duration":o[s]=hi.test(u)?Number.parseInt(u,10):je(u);break;case"caption":o.caption=_n(u);break;case"genres":case"keyscale":case"language":case"timesignature":o[s]=je(u);break;default:break}}s=void 0,a=[]};for(let u of n.split(`
`))if(!je(u).startsWith("<"))if(u!==""&&!/^\s/u.test(u)&&u.includes(":")){i();let d=u.indexOf(":");s=je(u.slice(0,d)).toLowerCase();let l=u.slice(d+1);je(l)!==""&&a.push(l)}else(u.startsWith(" ")||u.startsWith("	"))&&s!==void 0&&a.push(u);i()}return{metadata:o,audioCodes:e}}function dr(r){return r!==void 0&&"bpm"in r&&"keyscale"in r&&"timesignature"in r&&"duration"in r}var hn=80,yt=2,ve=`
\x85\u2028\u2029`,gn=`\0 	\r${ve}`,gi=[/^(?:yes|Yes|YES|no|No|NO|true|True|TRUE|false|False|FALSE|on|On|ON|off|Off|OFF)$/u,/^(?:[-+]?(?:[0-9][0-9_]*)\.[0-9_]*(?:[eE][-+][0-9]+)?|\.[0-9][0-9_]*(?:[eE][-+][0-9]+)?|[-+]?[0-9][0-9_]*(?::[0-5]?[0-9])+\.[0-9_]*|[-+]?\.(?:inf|Inf|INF)|\.(?:nan|NaN|NAN))$/u,/^(?:[-+]?0b[0-1_]+|[-+]?0[0-7_]+|[-+]?(?:0|[1-9][0-9_]*)|[-+]?0x[0-9a-fA-F_]+|[-+]?[1-9][0-9_]*(?::[0-5]?[0-9])+)$/u,/^(?:<<)$/u,/^(?:~|null|Null|NULL|)$/u,/^(?:[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]|[0-9][0-9][0-9][0-9]-[0-9][0-9]?-[0-9][0-9]?(?:[Tt]|[ \t]+)[0-9][0-9]?:[0-9][0-9]:[0-9][0-9](?:\.[0-9]*)?(?:[ \t]*(?:Z|[-+][0-9][0-9]?(?::[0-9][0-9])?))?)$/u,/^(?:=)$/u],wi=["yYnNtTfFoO","-+0123456789.","-+0123456789","<","~nN","0123456789","="];function _i(r){let e=r[0]??"";return!gi.some((t,n)=>(e===""?n===4:wi[n].includes(e))&&t.test(r))}function bi(r){let e=r.codePointAt(0);return(e===133||e>=160&&e<=55295||e>=57344&&e<=65533||e>=65536&&e<1114111)&&e!==65279}function yi(r){if(r.length===0)return{plain:!0,singleQuoted:!0};let e=r.join(""),t=e.startsWith("---")||e.startsWith("..."),n=!1,o=!1,s=!1,a=!1,i=!1,u=!1,d=!1,l=!1,f=!0,p=r.length===1||gn.includes(r[1]),m=!1,c=!1;for(let g=0;g<r.length;g+=1){let _=r[g];g===0?("#,[]{}&*!|>'\"%@`".includes(_)&&(t=!0),"?:".includes(_)&&p&&(t=!0),_==="-"&&p&&(t=!0)):(_===":"&&p&&(t=!0),_==="#"&&f&&(t=!0)),ve.includes(_)&&(n=!0);let b=_.codePointAt(0);!(_===`
`||b>=32&&b<=126)&&!bi(_)&&(o=!0),_===" "?(g===0&&(s=!0),g===r.length-1&&(i=!0),c&&(d=!0),m=!0,c=!1):ve.includes(_)?(g===0&&(a=!0),g===r.length-1&&(u=!0),m&&(l=!0),m=!1,c=!0):(m=!1,c=!1),f=gn.includes(_),p=g+2>=r.length||gn.includes(r[g+2])}let h=!0,w=!0;return(s||a||i||u)&&(h=!1),d&&(h=w=!1),(l||o)&&(h=w=!1),n&&(h=!1),t&&(h=!1),{plain:h,singleQuoted:w}}var wn=class{output="";column;whitespace=!1;indention=!1;constructor(e){this.output=`${e}:`,this.column=Array.from(this.output).length}write(e){this.output+=e,this.column+=Array.from(e).length}lineBreak(e=`
`){this.output+=e,this.whitespace=!0,this.indention=!0,this.column=0}indent(){(!this.indention||this.column>yt||this.column===yt&&!this.whitespace)&&this.lineBreak(),this.column<yt&&(this.whitespace=!0,this.output+=" ".repeat(yt-this.column),this.column=yt)}indicator(e,t,n=!1){this.write(this.whitespace||!t?e:` ${e}`),this.whitespace=n,this.indention=!1}plain(e){if(e.length===0)return;this.whitespace||this.write(" "),this.whitespace=!1,this.indention=!1;let t=!1,n=!1,o=0;for(let s=0;s<=e.length;s+=1){let a=e[s];if(t)a!==" "&&(o+1===s&&this.column>hn?(this.indent(),this.whitespace=!1,this.indention=!1):this.write(e.slice(o,s).join("")),o=s);else if(n){if(a===void 0||!ve.includes(a)){e[o]===`
`&&this.lineBreak();for(let i of e.slice(o,s))this.lineBreak(i===`
`?`
`:i);this.indent(),this.whitespace=!1,this.indention=!1,o=s}}else(a===void 0||` ${ve}`.includes(a))&&(this.write(e.slice(o,s).join("")),o=s);a!==void 0&&(t=a===" ",n=ve.includes(a))}}singleQuoted(e){this.indicator("'",!0);let t=!1,n=!1,o=0;for(let s=0;s<=e.length;s+=1){let a=e[s];if(t)(a===void 0||a!==" ")&&(o+1===s&&this.column>hn&&o!==0&&s!==e.length?this.indent():this.write(e.slice(o,s).join("")),o=s);else if(n){if(a===void 0||!ve.includes(a)){e[o]===`
`&&this.lineBreak();for(let i of e.slice(o,s))this.lineBreak(i===`
`?`
`:i);this.indent(),o=s}}else(a===void 0||` ${ve}`.includes(a)||a==="'")&&o<s&&(this.write(e.slice(o,s).join("")),o=s);a==="'"&&(this.write("''"),o=s+1),a!==void 0&&(t=a===" ",n=ve.includes(a))}this.indicator("'",!1)}doubleQuoted(e){let t={"\0":"0","\x07":"a","\b":"b","	":"t","\n":"n","\v":"v","\f":"f","\r":"r","\x1B":"e",'"':'"',"\\":"\\","\x85":"N","\xA0":"_","\u2028":"L","\u2029":"P"};this.indicator('"',!0);let n=0;for(let o=0;o<=e.length;o+=1){let s=e[o],a=s?.codePointAt(0),i=a!==void 0&&(a>=32&&a<=126||a>=160&&a<=55295||a>=57344&&a<=65533);if((s===void 0||'"\\\x85\u2028\u2029\uFEFF'.includes(s)||!i)&&(n<o&&(this.write(e.slice(n,o).join("")),n=o),s!==void 0)){let u=(l,f)=>l.toString(16).toUpperCase().padStart(f,"0"),d=t[s]!==void 0?`\\${t[s]}`:a<=255?`\\x${u(a,2)}`:a<=65535?`\\u${u(a,4)}`:`\\U${u(a,8)}`;this.write(d),n=o+1}if(o>0&&o<e.length-1&&(s===" "||n>=o)&&this.column+(o-n)>hn){let u=`${e.slice(n,o).join("")}\\`;n<o&&(n=o),this.write(u),this.indent(),this.whitespace=!1,this.indention=!1,e[n]===" "&&this.write("\\")}}this.indicator('"',!1)}};function xi(r,e){let t=new wn(r);if(typeof e=="number")return t.plain(Array.from(String(e))),t.output;let n=Array.from(e),o=yi(n);return _i(e)&&o.plain?t.plain(n):o.singleQuoted?t.singleQuoted(n):t.doubleQuoted(n),t.output}function ur(r){let e=[];for(let t of["bpm","caption","duration","keyscale","language","timesignature"]){let n=r[t];n!==void 0&&(t==="timesignature"&&typeof n=="string"&&n.endsWith("/4")&&(n=n.split("/")[0]??n),typeof n=="string"&&/^\d+$/u.test(n)&&(n=Number.parseInt(n,10)),e.push(xi(t,n)))}return`<think>
${e.join(`
`)}
</think>`}var bn=[1,2,3];var yn=3,xn=20,Ro={1:[1,.875,.75,.625,.5,.375,.25,.125],2:[1,.9333333333333333,.8571428571428571,.7692307692307693,.6666666666666666,.5454545454545454,.4,.2222222222222222],3:[1,.9545454545454546,.9,.8333333333333334,.75,.6428571428571429,.5,.3]},An=[1,.9545454545454546,.9333333333333333,.9,.875,.8571428571428571,.8333333333333334,.7692307692307693,.75,.6666666666666666,.6428571428571429,.625,.5454545454545454,.5,.4,.375,.3,.25,.2222222222222222,.125];function Bo(r){let e=bn[0],t=Number.POSITIVE_INFINITY;for(let n of bn){let o=Math.abs(n-r);o<t&&(t=o,e=n)}return e}function Fo(r){let e=An[0],t=Number.POSITIVE_INFINITY;for(let n of An){let o=Math.abs(n-r);o<t&&(t=o,e=n)}return e}function kn(r={}){if(r.timesteps!==void 0){let e=[...r.timesteps];for(;e.length>0&&e[e.length-1]===0;)e.pop();if(e.length>0)return e.slice(0,xn).map(Fo)}if(r.inferSteps!==void 0&&r.inferSteps>0){let e=Math.min(Math.floor(r.inferSteps),xn),t=r.shift??yn,n=Array.from({length:e},(o,s)=>1-s/e);return t===1?n:n.map(o=>t*o/(1+(t-1)*o))}return Ro[Bo(r.shift??yn)]}function Sn(r,e={}){return st({...e,enabled:e.enabled??r})}function st(r={}){return{enabled:r.enabled??!0,mode:r.mode??"double",scaler:r.scaler??.05,highScaler:r.highScaler??.02,wavelet:r.wavelet??"haar"}}function cr(r){return r.enabled?r.mode==="double"?r.scaler!==0||r.highScaler!==0:r.scaler!==0:!1}function En(r,e,t,n){let o=n??new Float32Array(r.length);for(let s=0;s<r.length;s+=1)o[s]=t*e[s]+(1-t)*r[s];return o}function Mo(r,e){let t=r&65535,n=r>>>16,o=e&65535,s=e>>>16,a=t*o,i=n*o,u=t*s,d=n*s,l=(a>>>16)+(i&65535)+(u&65535),f=((l&65535)<<16|a&65535)>>>0;return[d+(i>>>16)+(u>>>16)+(l>>>16)>>>0,f]}function Do(r,e){let[t,n,o,s]=r,[a,i]=e;for(let u=0;u<10;u+=1){let[d,l]=Mo(3528531795,t),[f,p]=Mo(3449720151,o),m=(f^n^a)>>>0,c=p,h=(d^s^i)>>>0,w=l;t=m,n=c,o=h,s=w,u<9&&(a=a+2654435769>>>0,i=i+3144134277>>>0)}return[t,n,o,s]}function Po(r){return(r+.5)*23283064365386963e-26}function Oo(r,e,t=0){let n=[e>>>0,(Math.floor(e/4294967296)^1481765933)>>>0],o=-1,s=[0,0,0,0];for(let a=0;a<r.length;a+=1){let i=t+a,d=i>>1;d!==o&&(s=Do([d>>>0,Math.floor(d/4294967296)>>>0,0,0],n),o=d);let l=Po(s[0]),f=Po(s[1]),p=Math.sqrt(-2*Math.log(l)),m=2*Math.PI*f;r[a]=i%2===0?p*Math.cos(m):p*Math.sin(m)}return r}function At(r,e,t){return Oo(new Float32Array(r*e),t)}var Uo=32,Go=1,zo=1,vn=200;function Nn(r={}){if(r.timesteps!==void 0){let o=r.timesteps.filter(s=>Number.isFinite(s)&&s>0&&s<=1);if(o.length>0)return o.slice(0,vn)}let e=Math.min(vn,Math.max(zo,Math.floor(r.inferSteps??Uo))),t=r.shift??Go;if(!Number.isFinite(t)||t<=0)throw new x("INTERNAL_INVARIANT","SFT schedule shift must be a positive number");let n=Array.from({length:e},(o,s)=>1-s/e);return t===1?n:n.map(o=>t*o/(1+(t-1)*o))}function kt(r){let{frames:e,startSeconds:t}=r,n=r.sampleRate??48e3;if(!Number.isSafeInteger(e)||e<=0)throw new x("INTERNAL_INVARIANT","frames must be a positive integer");let o=Math.max(0,t),s=r.endSeconds===-1?e*(1920/n):r.endSeconds;if(s<=o)throw new x("INTERNAL_INVARIANT",`repainting endSeconds (${s}) must be greater than startSeconds (${o})`);let a=Math.floor(o*n/1920),i=Math.floor(s*n/1920);a=Math.max(0,Math.min(a,e-1)),i=Math.max(a+1,Math.min(i,e));let u=new Array(e).fill(!1);for(let d=a;d<i;d+=1)u[d]=!0;return{startLatent:a,endLatent:i,mask:u}}function In(r,e=10){let t=r.length,n=new Float32Array(t);for(let s=0;s<t;s+=1)n[s]=r[s]?1:0;if(e<=0)return n;let o=-1;for(let s=0;s<t;s+=1)r[s]&&o===-1?o=s:!r[s]&&o!==-1&&(Vo(n,o,s,t,e),o=-1);return o!==-1&&Vo(n,o,t,t,e),n}function Vo(r,e,t,n,o){let s=Math.max(e-o,0),a=e-s;if(a>0)for(let d=0;d<a;d+=1)r[s+d]=(d+1)/(a+1);let u=Math.min(t+o,n)-t;if(u>0)for(let d=0;d<u;d+=1)r[t+d]=1-(d+1)/(u+1)}function lr(r){return r==="repaint"?"explicit":"auto"}function Tn(r){let{frames:e,sourceLatents:t,silenceLatents:n,mask:o}=r,s=r.channels??64,a=(r.chunkMaskMode??lr("repaint"))==="explicit",i=new Float32Array(e*128);for(let u=0;u<e;u+=1){let d=o[u]??!1,l=u*128,f=u*s,p=u%(n.length/s)*s;for(let m=0;m<s;m+=1)i[l+m]=d?n[p+m]??0:t[f+m]??0,i[l+64+m]=a?d?1:0:1}return i}function fr(r){let e=Math.floor(r);return r-e===.5?e%2===0?e:e+1:Math.round(r)}function St(r="balanced",e=.5){let t=Math.max(0,Math.min(1,e));if(r==="aggressive")return{injectionRatio:0,crossfadeFrames:0,wavCrossfadeSeconds:0};if(r==="conservative")return{injectionRatio:1,crossfadeFrames:25,wavCrossfadeSeconds:.05};let n=1-t;return{injectionRatio:n,crossfadeFrames:fr(25*n),wavCrossfadeSeconds:.05*n}}function Ln(r){let{generated:e,generatedSamples:t,source:n,sourceSamples:o,channels:s}=r,a=r.sampleRate??48e3,i=Math.min(t,o),u=Math.max(0,Math.min(Math.trunc(r.startSeconds*a),i)),d=Math.max(u,Math.min(Math.trunc(r.endSeconds*a),i)),l=e.slice(0,s*t);if(u===0&&d>=i)return l;let f=Math.trunc(r.crossfadeSeconds*a),p=new Float32Array(i);p.fill(1,u,d);let m=Math.max(u-f,0),c=u-m;for(let g=0;g<c;g+=1)p[m+g]=(g+1)/(c+1);let w=Math.min(d+f,i)-d;for(let g=0;g<w;g+=1)p[d+g]=1-(g+1)/(w+1);for(let g=0;g<s;g+=1){let _=g*t,b=g*o;for(let y=0;y<i;y+=1){let k=p[y];l[_+y]=k*e[_+y]+(1-k)*n[b+y]}}return l}function pr(r,e,t){let n=t<0?r:t,o=Math.max(0,-e),s=Math.max(0,n-r);return{leftSeconds:o,rightSeconds:s,startSeconds:e+o,endSeconds:n+o}}function Et(r,e,t,n,o){let s=n+t+o,a=new Float32Array(e*s);for(let i=0;i<e;i+=1)a.set(r.subarray(i*t,(i+1)*t),i*s+n);return a}function Cn(r,e,t){let n=pr(r/25,e,t),o=Math.round(n.leftSeconds*25),s=Math.round(n.rightSeconds*25),a=o/25;return{leftFrames:o,rightFrames:s,frames:o+r+s,startSeconds:Math.max(0,e+a),endSeconds:n.endSeconds-n.leftSeconds+a}}var jo={text2music:"Fill the audio semantic mask based on the given conditions:",repaint:"Repaint the mask area based on the given conditions:",cover:"Generate audio semantic tokens based on the given conditions:","cover-nofsq":"Generate audio semantic tokens based on the given conditions:",extract:"Extract the {TRACK_NAME} track from the audio:",extract_default:"Extract the track from the audio:",lego:"Generate the {TRACK_NAME} track based on the audio context:",lego_default:"Generate the track based on the audio context:",complete:"Complete the input track with {TRACK_CLASSES}:",complete_default:"Complete the input track:"};function be(r,e){return jo[r]??e}function We(r,e={}){if(e.instructionOverride!==void 0&&e.instructionOverride.trim().length>0)return e.instructionOverride.trim();let t="Fill the audio semantic mask based on the given conditions:";switch(r){case"text2music":return be("text2music",t);case"repaint":return be("repaint","Repaint the mask area based on the given conditions:");case"cover":case"cover-nofsq":return be("cover","Generate audio semantic tokens based on the given conditions:");case"extract":{let n=e.track?.trim();return n&&n.length>0?be("extract","Extract the {TRACK_NAME} track from the audio:").replace("{TRACK_NAME}",n.toUpperCase()):be("extract_default","Extract the track from the audio:")}case"lego":{let n=e.track?.trim();return n&&n.length>0?be("lego","Generate the {TRACK_NAME} track based on the audio context:").replace("{TRACK_NAME}",n.toUpperCase()):be("lego_default","Generate the track based on the audio context:")}case"complete":{let n=e.trackClasses?.filter(o=>!!(o&&o.trim().length>0));return n&&n.length>0?be("complete","Complete the input track with {TRACK_CLASSES}:").replace("{TRACK_CLASSES}",n.map(o=>o.toUpperCase()).join(" | ")):be("complete_default","Complete the input track:")}default:return be("text2music",t)}}function $n(r){let{task:e,frames:t,sourceLatents:n,silenceLatents:o,repaintMask:s}=r,a=r.channels??64;if(!Number.isSafeInteger(t)||t<=0)throw new x("INTERNAL_INVARIANT","frames must be a positive integer");let i=new Float32Array(t*128),u=(r.chunkMaskMode??lr(e))==="explicit",d=o?.length??0,l=n?.length??0;for(let f=0;f<t;f+=1){let p=f*128,m=f*a,c=d>0?f%Math.floor(d/a)*a:0,h=s?!!s[f]:!1,w,g=!1,_=!1;switch(e){case"text2music":w=1,_=!0;break;case"repaint":w=u&&!h?0:1,h?_=!0:g=!0;break;case"lego":w=s&&u?h?1:0:1,g=!0;break;default:w=1,g=!0;break}for(let b=0;b<a;b+=1){let y=0;g&&n&&m+b<l?y=n[m+b]??0:_&&o&&c+b<d&&(y=o[c+b]??0),i[p+b]=y,i[p+64+b]=w}}return i}function Rn(r,e){return Math.trunc(r*e)}function Bn(r,e){let t=1-e,n=0;for(let o=1;o<r.length;o+=1)Math.abs(r[o]-t)<Math.abs(r[n]-t)&&(n=o);return{index:n,timestep:r[n]}}function Fn(r,e,t,n){let o=r.slice(0,t*2*n);for(let s=0;s<t;s+=1)o.set(e.subarray(s*n,(s+1)*n),s*2*n);return o}function at(r){let e=r.stride??1,t=r.padding??0,o=(r.dilation??1)*(r.kernelSize-1)+1;return Math.floor((r.frames+2*t-o)/e)+1}function Mn(r){let e=r.padding??0;return(r.frames-1)*r.stride-2*e+r.kernelSize}function vt(r){let e=[1,...r.channelMultiples],t=r.upsamplingRatios.length,n=[];for(let o=0;o<=t;o+=1)n.push(r.channels*e[t-o]);return n}function it(r){let e=[1,...r.channelMultiples],t=r.downsamplingRatios.length,n=[];for(let o=0;o<t;o+=1)n.push({inputChannels:r.encoderHiddenSize*e[o],outputChannels:r.encoderHiddenSize*e[o+1]});return n}function Pn(r){return r.downsamplingRatios.reduce((e,t)=>e*t,1)}function Dn(r,e={}){let t=e.chunkFrames??32,n=e.overlapFrames??8;if(!Number.isSafeInteger(r)||r<=0)throw new RangeError("frames must be a positive integer");if(!Number.isSafeInteger(t)||t<=0)throw new RangeError("chunkFrames must be a positive integer");if(!Number.isSafeInteger(n)||n<0)throw new RangeError("overlapFrames must be a non-negative integer");if(r<=t)return[{windowStart:0,windowEnd:r,coreStart:0,coreEnd:r}];let o=n;for(;t-2*o<=0&&o>4;)o=Math.floor(o/2);o<4&&n>=4&&(o=4);let s=t-2*o;if(s<=0)throw new RangeError(`chunkFrames ${t} must exceed twice the overlap ${o}`);let a=[];for(let i=0;i<r;i+=s){let u=Math.min(i+s,r);a.push({windowStart:Math.max(0,i-o),windowEnd:Math.min(r,u+o),coreStart:i,coreEnd:u})}return a}var mr=48e3*15,Wo=48e3*2;function On(r,e={}){let t=e.chunkSamples??mr,n=e.overlapSamples??Wo;if(!Number.isSafeInteger(r)||r<=0)throw new RangeError("samples must be a positive integer");if(!Number.isSafeInteger(t)||t<=0)throw new RangeError("chunkSamples must be a positive integer");if(!Number.isSafeInteger(n)||n<0)throw new RangeError("overlapSamples must be a non-negative integer");if(r<=t)return[{windowStart:0,windowEnd:r,coreStart:0,coreEnd:r}];let o=t-2*n;if(o<=0)throw new RangeError(`chunkSamples ${t} must exceed twice the overlap ${n}`);let s=[];for(let a=0;a<r;a+=o){let i=Math.min(a+o,r);s.push({windowStart:Math.max(0,a-n),windowEnd:Math.min(r,i+n),coreStart:a,coreEnd:i})}return s}async function Un(r,e,t,n,o={}){if(t.shape.length!==2)throw new A(`${t.name}: embedding table must have rank 2`);if(t.dtype!=="BF16"&&t.dtype!=="F32")throw new A(`${t.name}: unsupported embedding dtype ${t.dtype}`);let[s,a]=t.shape;if(s<1||a<1)throw new A(`${t.name}: empty embedding table`);let i=a*_e(t.dtype),u=o.blockBytes??128*1024,d=o.concurrency??8;if(!Number.isSafeInteger(u)||u<i||!Number.isSafeInteger(d)||d<1)throw new Error("Invalid embedding read options");let l=new Array(n.length),f=new Set;for(let b=0;b<n.length;b+=1){let y=n[b];if(!Number.isSafeInteger(y)||y<0||y>=s)throw new A(`${t.name}: token id ${y} at position ${b} is outside 0..${s-1}`);l[b]=y,f.add(y)}let p=new Float32Array(n.length*a);if(f.size===0)return p;let m=Math.floor(u/i),c=[...f].sort((b,y)=>b-y),h=[];for(let b of c){let y=b-b%m,k=h.at(-1);k?.first===y?k.ids.push(b):h.push({first:y,endExclusive:Math.min(y+m,s),ids:[b]})}let w=new Map,g=0;async function _(){for(;g<h.length;){o.signal?.throwIfAborted();let b=h[g++],y=t.byteStart+b.first*i,k=t.byteStart+b.endExclusive*i,E=await r.readRange(e,y,k,o.signal);if(E.byteLength!==k-y)throw new A(`${t.name}: expected ${k-y} embedding bytes, got ${E.byteLength}`);let S=new DataView(E);for(let N of b.ids){let v=new Float32Array(a),T=(N-b.first)*i;if(t.dtype==="BF16"){let I=new Uint16Array(a);for(let L=0;L<a;L+=1)I[L]=S.getUint16(T+L*2,!0);ie(I,v)}else for(let I=0;I<a;I+=1)v[I]=S.getFloat32(T+I*4,!0);w.set(N,v)}}}await Promise.all(Array.from({length:Math.min(d,h.length)},()=>_()));for(let b=0;b<l.length;b+=1)p.set(w.get(l[b]),b*a);return p}function $i(r,e){if(typeof r!="object"||r===null||Array.isArray(r))throw new A(`${e} must be an object`);return r}function qe(r,e){let t=r[e];if(typeof t!="number"||!Number.isSafeInteger(t)||t<1)throw new A(`Qwen config ${e} must be a positive integer`);return t}function qo(r,e){let t=r[e];if(typeof t!="number"||!Number.isFinite(t)||t<=0)throw new A(`Qwen config ${e} must be a positive number`);return t}function Ho(r){let e=$i(r,"Qwen config");if(e.model_type!=="qwen3")throw new A(`Expected a qwen3 model, got ${String(e.model_type)}`);if(e.attention_bias!==!1||e.hidden_act!=="silu")throw new A("Qwen attention bias or activation is unsupported");if(e.use_sliding_window===!0||e.rope_scaling!==null&&e.rope_scaling!==void 0)throw new A("Qwen sliding attention or RoPE scaling is unsupported");let t=qe(e,"vocab_size"),n=qe(e,"hidden_size"),o=qe(e,"intermediate_size"),s=qe(e,"num_hidden_layers"),a=qe(e,"num_attention_heads"),i=qe(e,"num_key_value_heads"),u=e.head_dim===void 0?n/a:qe(e,"head_dim");if(!Number.isSafeInteger(u)||u<1||a%i!==0)throw new A("Qwen attention head dimensions are incompatible");let d=e.layer_types;if(d!==void 0&&(!Array.isArray(d)||d.length!==s||d.some(l=>l!=="full_attention")))throw new A("Qwen layer_types must all be full_attention");return{vocabSize:t,hiddenSize:n,intermediateSize:o,numHiddenLayers:s,heads:a,kvHeads:i,headDim:u,rmsNormEps:qo(e,"rms_norm_eps"),ropeTheta:qo(e,"rope_theta")}}function hr(r,e,t="model.safetensors",n=""){let o=Ho(r),{hiddenSize:s,intermediateSize:a,heads:i,kvHeads:u,headDim:d,vocabSize:l,numHiddenLayers:f}=o,p=(w,g)=>{let _=`${n}${w}`,b=e.tensors.get(_);if(b===void 0)throw new A(`Qwen is missing ${_}`);if(b.shape.length!==g.length||b.shape.some((y,k)=>y!==g[k]))throw new A(`Qwen ${_} has shape [${b.shape.join(", ")}], expected [${g.join(", ")}]`);if(b.dtype!=="BF16"&&b.dtype!=="F32")throw new A(`Qwen ${_} has unsupported dtype ${b.dtype}`);return b},m=p("embed_tokens.weight",[l,s]),c=[];for(let w=0;w<f;w+=1){let g=`layers.${w}.`;c.push(p(`${g}input_layernorm.weight`,[s]),p(`${g}self_attn.q_proj.weight`,[i*d,s]),p(`${g}self_attn.k_proj.weight`,[u*d,s]),p(`${g}self_attn.v_proj.weight`,[u*d,s]),p(`${g}self_attn.o_proj.weight`,[s,i*d]),p(`${g}self_attn.q_norm.weight`,[d]),p(`${g}self_attn.k_norm.weight`,[d]),p(`${g}post_attention_layernorm.weight`,[s]),p(`${g}mlp.gate_proj.weight`,[a,s]),p(`${g}mlp.up_proj.weight`,[a,s]),p(`${g}mlp.down_proj.weight`,[s,a]))}c.push(p("norm.weight",[s]));let h=c.reduce((w,g)=>w+g.byteLength*(g.dtype==="BF16"?2:1),0);return{config:o,tensorPath:t,embedding:m,weights:c,weightBytesF32:h}}async function Nt(r,e={}){let t=e.tensorPath??"model.safetensors",[n,o]=await Promise.all([r.readJson("config.json",e.signal),ee(r,t,e.signal===void 0?{}:{signal:e.signal})]);return hr(n,o,t)}async function dt(r,e={}){let t=e.tensorPath??"model.safetensors",n=e.signal===void 0?{}:{signal:e.signal},o=await r.readJson("config.json",e.signal);try{let l=await ee(r,t,n);return{rawConfig:o,header:l,tensorPath:t,tensorPaths:new Map}}catch(l){if(e.tensorPath!==void 0||!(l instanceof Q)||l.status!==404)throw l}let s=wo(await r.readJson("model.safetensors.index.json",e.signal)),a=await Promise.all(s.shards.map(async l=>({path:l,header:await ee(r,l,n)}))),i=new Map,u=new Map;for(let{path:l,header:f}of a)for(let[p,m]of f.tensors){if(s.weightMap.get(p)!==l)throw new A(`ACE shard index disagrees with ${l} for ${p}`);if(i.has(p))throw new A(`ACE shard tensors duplicate ${p}`);i.set(p,m),u.set(p,l)}for(let l of s.weightMap.keys())if(!i.has(l))throw new A(`ACE shard index references missing ${l}`);let d={headerByteLength:0,dataStart:0,metadata:void 0,tensors:i,payloadByteLength:a.reduce((l,{header:f})=>l+f.payloadByteLength,0)};return{rawConfig:o,header:d,tensorPath:t,tensorPaths:u}}function Ko(r,e,t="model.safetensors",n=new Map){let o=Ee(r);if(o.hiddenAct!=="silu"||o.attentionBias||o.ropeScaling!==null)throw new A("ACE lyric encoder requires SiLU, bias-free attention and default RoPE");let s=ze(o),a=o.encoderIntermediateSize??o.intermediateSize,i=o.encoderNumAttentionHeads??o.numAttentionHeads,u=o.encoderNumKeyValueHeads??o.numKeyValueHeads,{headDim:d,textHiddenDim:l}=o;if(i%u!==0||o.numLyricEncoderHiddenLayers>o.layerTypes.length)throw new A("ACE lyric encoder attention dimensions are incompatible");let f={hiddenSize:s,intermediateSize:a,heads:i,kvHeads:u,headDim:d,textHiddenDim:l,rmsNormEps:o.rmsNormEps,ropeTheta:o.ropeTheta,slidingWindow:o.slidingWindow??0,layerTypes:o.layerTypes.slice(0,o.numLyricEncoderHiddenLayers).map(w=>o.useSlidingWindow?w:"full_attention")},p=[],m=(w,g)=>{let _=e.tensors.get(w);if(_===void 0)throw new A(`ACE is missing ${w}`);if(_.shape.length!==g.length||_.shape.some((b,y)=>b!==g[y]))throw new A(`ACE ${w} has shape [${_.shape.join(", ")}], expected [${g.join(", ")}]`);if(_.dtype!=="BF16"&&_.dtype!=="F32")throw new A(`ACE ${w} has unsupported dtype ${_.dtype}`);p.push(_)},c="encoder.lyric_encoder.";m(`${c}embed_tokens.weight`,[s,l]),m(`${c}embed_tokens.bias`,[s]);for(let w=0;w<o.numLyricEncoderHiddenLayers;w+=1){let g=`${c}layers.${w}.`;m(`${g}input_layernorm.weight`,[s]),m(`${g}self_attn.q_proj.weight`,[i*d,s]),m(`${g}self_attn.k_proj.weight`,[u*d,s]),m(`${g}self_attn.v_proj.weight`,[u*d,s]),m(`${g}self_attn.o_proj.weight`,[s,i*d]),m(`${g}self_attn.q_norm.weight`,[d]),m(`${g}self_attn.k_norm.weight`,[d]),m(`${g}post_attention_layernorm.weight`,[s]),m(`${g}mlp.gate_proj.weight`,[a,s]),m(`${g}mlp.up_proj.weight`,[a,s]),m(`${g}mlp.down_proj.weight`,[s,a])}m(`${c}norm.weight`,[s]),m("encoder.text_projector.weight",[s,l]);let h=p.reduce((w,g)=>w+g.byteLength*(g.dtype==="BF16"?2:1),0);return{config:o,lyricConfig:f,tensorPath:t,tensorPaths:n,weights:p,weightBytesF32:h}}async function It(r,e={}){let{rawConfig:t,header:n,tensorPath:o,tensorPaths:s}=await dt(r,e);return Ko(t,n,o,s)}function Qo(r,e,t="model.safetensors",n=new Map){let o=Ee(r),s=ze(o),a={hiddenSize:s,intermediateSize:o.encoderIntermediateSize??o.intermediateSize,heads:o.encoderNumAttentionHeads??o.numAttentionHeads,kvHeads:o.encoderNumKeyValueHeads??o.numKeyValueHeads,headDim:o.headDim,rmsNormEps:o.rmsNormEps,ropeTheta:o.ropeTheta,acousticDim:o.audioAcousticHiddenDim,poolWindowSize:o.poolWindowSize,levels:o.fsqInputLevels,numLayers:o.numAttentionPoolerHiddenLayers};if(o.fsqDim!==s)throw new A(`FSQ width ${o.fsqDim} differs from the tokenizer width ${s}`);if(o.fsqInputNumQuantizers!==1)throw new A(`Only one FSQ quantizer is supported, not ${o.fsqInputNumQuantizers}`);let{heads:i,kvHeads:u,headDim:d,intermediateSize:l,acousticDim:f,poolWindowSize:p}=a,m=a.levels.length,c=(b,y,k)=>{let E=e.tensors.get(y);if(E===void 0)throw new A(`ACE is missing ${y}`);if(E.shape.length!==k.length||E.shape.some((S,N)=>S!==k[N]))throw new A(`ACE ${y} has shape [${E.shape.join(", ")}], expected [${k.join(", ")}]`);if(E.dtype!=="BF16"&&E.dtype!=="F32")throw new A(`ACE ${y} has unsupported dtype ${E.dtype}`);b.push(E)},h=(b,y)=>{for(let k=0;k<a.numLayers;k+=1){let E=`${y}layers.${k}.`;c(b,`${E}input_layernorm.weight`,[s]),c(b,`${E}self_attn.q_proj.weight`,[i*d,s]),c(b,`${E}self_attn.k_proj.weight`,[u*d,s]),c(b,`${E}self_attn.v_proj.weight`,[u*d,s]),c(b,`${E}self_attn.o_proj.weight`,[s,i*d]),c(b,`${E}self_attn.q_norm.weight`,[d]),c(b,`${E}self_attn.k_norm.weight`,[d]),c(b,`${E}post_attention_layernorm.weight`,[s]),c(b,`${E}mlp.gate_proj.weight`,[l,s]),c(b,`${E}mlp.up_proj.weight`,[l,s]),c(b,`${E}mlp.down_proj.weight`,[s,l])}},w=[];c(w,"tokenizer.audio_acoustic_proj.weight",[s,f]),c(w,"tokenizer.audio_acoustic_proj.bias",[s]),c(w,"tokenizer.attention_pooler.embed_tokens.weight",[s,s]),c(w,"tokenizer.attention_pooler.embed_tokens.bias",[s]),c(w,"tokenizer.attention_pooler.special_token",[1,1,s]),h(w,"tokenizer.attention_pooler."),c(w,"tokenizer.attention_pooler.norm.weight",[s]),c(w,"tokenizer.quantizer.project_in.weight",[m,s]),c(w,"tokenizer.quantizer.project_in.bias",[m]),c(w,"tokenizer.quantizer.project_out.weight",[s,m]),c(w,"tokenizer.quantizer.project_out.bias",[s]);let g=[];c(g,"detokenizer.embed_tokens.weight",[s,s]),c(g,"detokenizer.embed_tokens.bias",[s]),c(g,"detokenizer.special_tokens",[1,p,s]),h(g,"detokenizer."),c(g,"detokenizer.norm.weight",[s]),c(g,"detokenizer.proj_out.weight",[f,s]),c(g,"detokenizer.proj_out.bias",[f]);let _=[...w,...g].reduce((b,y)=>b+y.byteLength*(y.dtype==="BF16"?2:1),0);return{config:a,tensorPath:t,tensorPaths:n,tokenizerWeights:w,detokenizerWeights:g,weightBytesF32:_}}async function Gn(r,e={}){let{rawConfig:t,header:n,tensorPath:o,tensorPaths:s}=await dt(r,e);return Qo(t,n,o,s)}function Xo(r,e,t="model.safetensors",n=new Map){let o=Ee(r);if(o.hiddenAct!=="silu"||o.attentionBias||o.ropeScaling!==null)throw new A("ACE DiT requires SiLU, bias-free attention and default RoPE");let{hiddenSize:s,intermediateSize:a,headDim:i,inChannels:u,patchSize:d,audioAcousticHiddenDim:l,numHiddenLayers:f,numAttentionHeads:p,numKeyValueHeads:m}=o;if(p%m!==0)throw new A("ACE DiT query heads must be divisible by key/value heads");let c=ze(o),h={hiddenSize:s,encoderHiddenSize:c,intermediateSize:a,numHiddenLayers:f,heads:p,kvHeads:m,headDim:i,latentChannels:l,inChannels:u,patchSize:d,slidingWindow:o.slidingWindow??0,rmsNormEps:o.rmsNormEps,ropeTheta:o.ropeTheta,layerTypes:o.layerTypes.map(S=>o.useSlidingWindow?S:"full_attention")},w=(S,N)=>{let v=e.tensors.get(S);if(v===void 0)throw new A(`ACE DiT is missing ${S}`);if(v.shape.length!==N.length||v.shape.some((T,I)=>T!==N[I]))throw new A(`ACE DiT ${S} has shape [${v.shape.join(", ")}], expected [${N.join(", ")}]`);if(v.dtype!=="BF16"&&v.dtype!=="F32")throw new A(`ACE DiT ${S} has unsupported dtype ${v.dtype}`);return v},g=w("null_condition_emb",[1,1,c]),_=[],b=(S,N)=>{_.push(w(`decoder.${S}`,N))};b("condition_embedder.weight",[s,c]),b("condition_embedder.bias",[s]),b("proj_in.1.weight",[s,u,d]),b("proj_in.1.bias",[s]),b("proj_out.1.weight",[s,l,d]),b("proj_out.1.bias",[l]),b("norm_out.weight",[s]),b("scale_shift_table",[1,2,s]);for(let S of["time_embed","time_embed_r"])b(`${S}.linear_1.weight`,[s,256]),b(`${S}.linear_1.bias`,[s]),b(`${S}.linear_2.weight`,[s,s]),b(`${S}.linear_2.bias`,[s]),b(`${S}.time_proj.weight`,[6*s,s]),b(`${S}.time_proj.bias`,[6*s]);let y=[];for(let S=0;S<f;S+=1){let N=[],v=(T,I)=>{N.push(w(`decoder.layers.${S}.${T}`,I))};v("self_attn_norm.weight",[s]),v("self_attn.q_proj.weight",[p*i,s]),v("self_attn.k_proj.weight",[m*i,s]),v("self_attn.v_proj.weight",[m*i,s]),v("self_attn.o_proj.weight",[s,p*i]),v("self_attn.q_norm.weight",[i]),v("self_attn.k_norm.weight",[i]),v("cross_attn_norm.weight",[s]),v("cross_attn.q_proj.weight",[p*i,s]),v("cross_attn.k_proj.weight",[m*i,s]),v("cross_attn.v_proj.weight",[m*i,s]),v("cross_attn.o_proj.weight",[s,p*i]),v("cross_attn.q_norm.weight",[i]),v("cross_attn.k_norm.weight",[i]),v("mlp_norm.weight",[s]),v("mlp.gate_proj.weight",[a,s]),v("mlp.up_proj.weight",[a,s]),v("mlp.down_proj.weight",[s,a]),v("scale_shift_table",[1,6,s]),y.push(N)}let E=[g,..._,...y.flat()].reduce((S,N)=>S+N.byteLength*(N.dtype==="BF16"?2:1),0);return{config:o,ditConfig:h,tensorPath:t,tensorPaths:n,nullConditionWeight:g,modelWeights:_,layerWeights:y,weightBytesF32:E}}async function zn(r,e={}){let{rawConfig:t,header:n,tensorPath:o,tensorPaths:s}=await dt(r,e);return Xo(t,n,o,s)}function Yo(r){if(typeof r!="object"||r===null||Array.isArray(r))throw new A("VAE config must be an object");return r}function He(r,e){if(typeof r!="number"||!Number.isSafeInteger(r)||r<=0)throw new A(`VAE ${e} must be a positive integer`);return r}function gr(r,e){if(!Array.isArray(r)||r.length===0)throw new A(`VAE ${e} must be a nonempty array`);return r.map((t,n)=>He(t,`${e}[${n}]`))}function Zo(r){let e=Yo(r);if(e._class_name!=="AutoencoderOobleck")throw new A("VAE must be AutoencoderOobleck");let t=gr(e.downsampling_ratios,"downsampling_ratios"),n=gr(e.channel_multiples,"channel_multiples");if(t.length!==n.length)throw new A("VAE ratios and channel multiples must have equal length");if(n[0]!==1)throw new A("VAE first channel multiple must be 1");return{channels:He(e.decoder_channels,"decoder_channels"),inputChannels:He(e.decoder_input_channels,"decoder_input_channels"),audioChannels:He(e.audio_channels,"audio_channels"),upsamplingRatios:t.reverse(),channelMultiples:n}}function Jo(r){let e=Yo(r);if(e._class_name!=="AutoencoderOobleck")throw new A("VAE must be AutoencoderOobleck");let t=gr(e.downsampling_ratios,"downsampling_ratios"),n=gr(e.channel_multiples,"channel_multiples");if(t.length!==n.length)throw new A("VAE ratios and channel multiples must have equal length");if(n[0]!==1)throw new A("VAE first channel multiple must be 1");return{encoderHiddenSize:He(e.encoder_hidden_size,"encoder_hidden_size"),audioChannels:He(e.audio_channels,"audio_channels"),downsamplingRatios:t,channelMultiples:n,latentChannels:He(e.decoder_input_channels,"decoder_input_channels")}}function es(r,e,t="diffusion_pytorch_model.safetensors"){let n=Zo(r),o=vt(n),s=[],a=(l,f)=>{let p=e.tensors.get(`decoder.${l}`);if(p===void 0)throw new A(`VAE is missing decoder.${l}`);if(p.shape.length!==f.length||p.shape.some((m,c)=>m!==f[c]))throw new A(`VAE ${p.name} has shape [${p.shape.join(", ")}], expected [${f.join(", ")}]`);if(p.dtype!=="BF16"&&p.dtype!=="F32")throw new A(`VAE ${p.name} has unsupported dtype ${p.dtype}`);s.push(p)},i=(l,f,p,m,c)=>{a(`${l}.weight_g`,[f,1,1]),a(`${l}.weight_v`,[f,p,m]),c!==void 0&&a(`${l}.bias`,[c])},u=(l,f)=>{a(`${l}.alpha`,[1,f,1]),a(`${l}.beta`,[1,f,1])};i("conv1",o[0],n.inputChannels,7,o[0]);for(let l=0;l<n.upsamplingRatios.length;l+=1){let f=o[l],p=o[l+1],m=`block.${l}`;u(`${m}.snake1`,f),i(`${m}.conv_t1`,f,p,2*n.upsamplingRatios[l],p);for(let c=1;c<=3;c+=1){let h=`${m}.res_unit${c}`;u(`${h}.snake1`,p),i(`${h}.conv1`,p,p,7,p),u(`${h}.snake2`,p),i(`${h}.conv2`,p,p,1,p)}}u("snake1",n.channels),i("conv2",n.audioChannels,n.channels,7,void 0);let d=s.reduce((l,f)=>l+f.byteLength*(f.dtype==="BF16"?2:1),0);return{config:n,tensorPath:t,weights:s,weightBytesF32:d}}function ts(r,e,t="diffusion_pytorch_model.safetensors"){let n=Jo(r),o=it(n),s=[],a=(m,c)=>{let h=e.tensors.get(`encoder.${m}`);if(h===void 0)throw new A(`VAE is missing encoder.${m}`);if(h.shape.length!==c.length||h.shape.some((w,g)=>w!==c[g]))throw new A(`VAE ${h.name} has shape [${h.shape.join(", ")}], expected [${c.join(", ")}]`);if(h.dtype!=="BF16"&&h.dtype!=="F32")throw new A(`VAE ${h.name} has unsupported dtype ${h.dtype}`);s.push(h)},i=(m,c,h,w,g)=>{a(`${m}.weight_g`,[c,1,1]),a(`${m}.weight_v`,[c,h,w]),g!==void 0&&a(`${m}.bias`,[g])},u=(m,c)=>{a(`${m}.alpha`,[1,c,1]),a(`${m}.beta`,[1,c,1])};i("conv1",n.encoderHiddenSize,n.audioChannels,7,n.encoderHiddenSize);for(let m=0;m<n.downsamplingRatios.length;m+=1){let c=o[m];if(c===void 0)throw new A(`Missing stage ${m}`);let{inputChannels:h,outputChannels:w}=c,g=n.downsamplingRatios[m],_=`block.${m}`;for(let b=1;b<=3;b+=1){let y=`${_}.res_unit${b}`;u(`${y}.snake1`,h),i(`${y}.conv1`,h,h,7,h),u(`${y}.snake2`,h),i(`${y}.conv2`,h,h,1,h)}u(`${_}.snake1`,h),i(`${_}.conv1`,w,h,2*g,w)}let d=o[o.length-1];if(d===void 0)throw new A("Missing encoder stages");let l=d.outputChannels;u("snake1",l);let f=(n.latentChannels??64)*2;i("conv2",f,l,3,f);let p=s.reduce((m,c)=>m+c.byteLength*(c.dtype==="BF16"?2:1),0);return{config:n,tensorPath:t,weights:s,weightBytesF32:p}}async function Vn(r,e={}){let t=e.tensorPath??"diffusion_pytorch_model.safetensors",[n,o]=await Promise.all([r.readJson("config.json",e.signal),ee(r,t,e.signal===void 0?{}:{signal:e.signal})]);return es(n,o,t)}async function jn(r,e={}){let t=e.tensorPath??"diffusion_pytorch_model.safetensors",[n,o]=await Promise.all([r.readJson("config.json",e.signal),ee(r,t,e.signal===void 0?{}:{signal:e.signal})]);return ts(n,o,t)}function rs(r,e){if(!Number.isSafeInteger(e)||e<=0)throw new x("INTERNAL_INVARIANT","channels must be a positive integer");if(e===1)return new Float32Array(r);if(r.length%e!==0)throw new x("INTERNAL_INVARIANT",`Planar PCM length ${r.length} is not divisible by ${e} channels`);let t=r.length/e,n=new Float32Array(r.length);for(let o=0;o<t;o+=1)for(let s=0;s<e;s+=1)n[o*e+s]=r[s*t+o];return n}function Tt(r,e){let{sampleRate:t,channels:n}=e,o=e.bitDepth??16,s=e.isPlanar??!0;if(!Number.isSafeInteger(t)||t<=0)throw new x("INTERNAL_INVARIANT","sampleRate must be a positive integer");if(!Number.isSafeInteger(n)||n<=0)throw new x("INTERNAL_INVARIANT","channels must be a positive integer");if(o!==16&&o!==32)throw new x("INTERNAL_INVARIANT","bitDepth must be 16 or 32");if(r.length%n!==0)throw new x("INTERNAL_INVARIANT",`PCM sample count ${r.length} is not divisible by ${n} channels`);let a=s&&n>1?rs(r,n):r,i=a.length,u=o/8,d=n*u,l=t*d,f=i*u,m=44+f,c=new ArrayBuffer(m),h=new DataView(c);h.setUint8(0,82),h.setUint8(1,73),h.setUint8(2,70),h.setUint8(3,70),h.setUint32(4,36+f,!0),h.setUint8(8,87),h.setUint8(9,65),h.setUint8(10,86),h.setUint8(11,69),h.setUint8(12,102),h.setUint8(13,109),h.setUint8(14,116),h.setUint8(15,32),h.setUint32(16,16,!0);let w=o===32?3:1;if(h.setUint16(20,w,!0),h.setUint16(22,n,!0),h.setUint32(24,t,!0),h.setUint32(28,l,!0),h.setUint16(32,d,!0),h.setUint16(34,o,!0),h.setUint8(36,100),h.setUint8(37,97),h.setUint8(38,116),h.setUint8(39,97),h.setUint32(40,f,!0),o===16){let g=44;for(let _=0;_<i;_+=1){let b=a[_],y=Math.max(-1,Math.min(1,Number.isFinite(b)?b:0)),k=y<0?Math.round(y*32768):Math.round(y*32767),E=Math.max(-32768,Math.min(32767,k));h.setInt16(g,E,!0),g+=2}}else{let g=44;for(let _=0;_<i;_+=1){let b=a[_];h.setFloat32(g,Number.isFinite(b)?b:0,!0),g+=4}}return new Uint8Array(c)}function ns(r){if(r.byteLength<44)throw new x("INTERNAL_INVARIANT","WAV bytes too short to contain a header");let e=new DataView(r.buffer,r.byteOffset,r.byteLength),t=String.fromCharCode(e.getUint8(0),e.getUint8(1),e.getUint8(2),e.getUint8(3)),n=String.fromCharCode(e.getUint8(8),e.getUint8(9),e.getUint8(10),e.getUint8(11));if(t!=="RIFF"||n!=="WAVE")throw new x("INTERNAL_INVARIANT","Invalid WAV file: missing RIFF/WAVE signature");let o=12,s=1,a=2,i=48e3,u=16,d=-1,l=0;for(;o+8<=r.byteLength;){let h=String.fromCharCode(e.getUint8(o),e.getUint8(o+1),e.getUint8(o+2),e.getUint8(o+3)),w=e.getUint32(o+4,!0);if(h==="fmt ")s=e.getUint16(o+8,!0),a=e.getUint16(o+10,!0),i=e.getUint32(o+12,!0),u=e.getUint16(o+22,!0);else if(h==="data"){d=o+8,l=Math.min(w,r.byteLength-d);break}o+=8+w}if(d===-1)throw new x("INTERNAL_INVARIANT","WAV file contains no data chunk");if(a<=0||i<=0)throw new x("INTERNAL_INVARIANT","Invalid WAV channel count or sample rate");if(s!==1&&s!==3)throw new x("INTERNAL_INVARIANT",`Unsupported WAV audio format: ${s}`);if(u!==16&&u!==32)throw new x("INTERNAL_INVARIANT",`Unsupported WAV bit depth: ${u}`);let f=u/8,p=Math.floor(l/f),m=Math.floor(p/a),c=new Float32Array(a*m);if(s===1&&u===16)for(let h=0;h<m;h+=1)for(let w=0;w<a;w+=1){let g=d+(h*a+w)*2,_=e.getInt16(g,!0);c[w*m+h]=_<0?_/32768:_/32767}else if(s===3&&u===32)for(let h=0;h<m;h+=1)for(let w=0;w<a;w+=1){let g=d+(h*a+w)*4;c[w*m+h]=e.getFloat32(g,!0)}return{pcm:c,sampleRate:i,channels:a,samplesPerChannel:m}}function os(r,e,t,n,o){if(e===t)return{pcm:new Float32Array(r),samplesPerChannel:o};let s=t/e,a=Math.max(1,Math.round(o*s)),i=new Float32Array(n*a);for(let u=0;u<n;u+=1){let d=u*o,l=u*a;for(let f=0;f<a;f+=1){let p=f/s,m=Math.floor(p),c=Math.min(m+1,o-1),h=p-m,w=r[d+m],g=r[d+c];i[l+f]=w*(1-h)+g*h}}return{pcm:i,samplesPerChannel:a}}function Wn(r,e,t,n){let o,s=n;t===1?(o=new Float32Array(s*2),o.set(r.subarray(0,s),0),o.set(r.subarray(0,s),s)):(o=new Float32Array(s*2),o.set(r.subarray(0,s),0),o.set(r.subarray(s,s*2),s));let a=o;if(e!==48e3){let i=os(o,e,48e3,2,s);a=i.pcm,s=i.samplesPerChannel}for(let i=0;i<a.length;i+=1){let u=a[i];u>1?a[i]=1:u<-1&&(a[i]=-1)}return{pcm:a,samplesPerChannel:s}}function wr(r,e={}){if(r instanceof Float32Array){let o=e.channels??2,s=e.isPlanar??!0,a=Math.floor(r.length/o),i=r;if(!s&&o>1){i=new Float32Array(r.length);for(let u=0;u<a;u+=1)for(let d=0;d<o;d+=1)i[d*a+u]=r[u*o+d]}return Wn(i,e.sampleRate??48e3,o,a)}let t=r instanceof Uint8Array?r:new Uint8Array(r),n=ns(t);return Wn(n.pcm,n.sampleRate,n.channels,n.samplesPerChannel)}function Ri(r){if(r==null)return[];if(typeof r=="string")return r.trim().split(/\s+/).filter(Boolean);if(!Array.isArray(r))throw new A("adapter_config.target_modules must be an array of strings");return r.map((e,t)=>{if(typeof e!="string")throw new A(`adapter_config.target_modules[${t}] must be a string`);return e})}function ss(r,e){if(r==null)return{};let t=Ge(r,`adapter_config.${e}`),n={};for(let[o,s]of Object.entries(t)){if(typeof s!="number"||!Number.isFinite(s)||s<=0)throw new A(`adapter_config.${e}.${o} must be a positive number`);n[o]=s}return n}function as(r,e){for(let[t,n]of Object.entries(r))if(new RegExp(`^(.*\\.)?(${t})$`).test(e))return n}function is(r,e){let t=as(r.rankPattern,e)??r.r,n=as(r.alphaPattern,e)??r.loraAlpha;return{rank:t,scaling:r.useRslora?n/Math.sqrt(t):n/t}}function ds(r){let e=Ge(r,"PEFT adapter_config.json"),t=Fe(e,"peft_type","LORA").toUpperCase();if(t!=="LORA")throw new A(`adapter_config.json peft_type must be "LORA", got "${t}"`);let n=G(e,"r",8),o=ue(e,"lora_alpha",n);if(o<=0)throw new A(`adapter_config.lora_alpha must be positive, got ${o}`);if(ce(e,"fan_in_fan_out",!1))throw new A("adapter_config.fan_in_fan_out is for Conv1D layers, which the DiT does not have");let s=ue(e,"lora_dropout",0),a=Fe(e,"bias","none"),i=Ri(e.target_modules),u=ce(e,"use_rslora",!1),d=e.base_model_name_or_path;return{baseModelNameOrPath:typeof d=="string"?d:void 0,peftType:t,r:n,loraAlpha:o,loraDropout:s,targetModules:i,bias:a,useRslora:u,rankPattern:ss(e.rank_pattern,"rank_pattern"),alphaPattern:ss(e.alpha_pattern,"alpha_pattern"),useDora:ce(e,"use_dora",!1),loraBias:ce(e,"lora_bias",!1),scaling:u?o/Math.sqrt(n):o/n}}var Lt="lokr_weights.safetensors",Bi=/^(lycoris_.+)\.(lokr_w1|lokr_w1_a|lokr_w1_b|lokr_w2|lokr_w2_a|lokr_w2_b|lokr_t1|lokr_t2|alpha|dora_scale)$/,Fi=/^lycoris_layers_(\d+)_(self_attn|cross_attn|mlp)_([a-z]+_proj)$/,Mi={self_attn:["q_proj","k_proj","v_proj","o_proj"],cross_attn:["q_proj","k_proj","v_proj","o_proj"],mlp:["gate_proj","up_proj","down_proj"]};function cs(r){let e=r?.lokr_config,t={};if(e!==void 0&&e.trim()!=="")try{t=Ge(JSON.parse(e),"lokr_config")}catch(n){throw n instanceof A?n:new A(`lokr_config metadata is not JSON: ${String(n)}`)}return{linearDim:G(t,"linear_dim",64),linearAlpha:ue(t,"linear_alpha",128),weightDecompose:ce(t,"weight_decompose",!1)}}function _r(r){let[e,t]=r.shape;if(r.shape.length!==2||e===void 0||t===void 0)throw new A(`LoKr ${r.name} must be 2D, got [${r.shape.join(", ")}]`);if(r.dtype!=="F32"&&r.dtype!=="BF16"&&r.dtype!=="F16")throw new A(`LoKr ${r.name} has unsupported dtype ${r.dtype}`);return[e,t]}function us(r,e,t){let n=t.get(`lokr_${e}`),o=t.get(`lokr_${e}_a`),s=t.get(`lokr_${e}_b`);if(n!==void 0){if(o!==void 0||s!==void 0)throw new A(`LoKr ${r} stores ${e} both whole and factored`);let[l,f]=_r(n);return{kind:"full",weight:n,rows:l,cols:f}}if(o===void 0||s===void 0)throw new A(`LoKr ${r} is missing lokr_${e}`);let[a,i]=_r(o),[u,d]=_r(s);if(i!==u)throw new A(`LoKr ${r} ${e} halves have ranks ${i} and ${u}`);return{kind:"lowRank",a:o,b:s,rows:a,cols:d,rank:i}}function ls(r,e=Lt){let t=cs(r.metadata),n=new Map;for(let i of r.tensors.values()){let u=Bi.exec(i.name);if(u===null)throw new A(`LoKr file has an unexpected tensor ${i.name}`);let[,d,l]=u;if(d===void 0||l===void 0)continue;let f=n.get(d)??new Map;f.set(l,i),n.set(d,f)}if(n.size===0)throw new A("LoKr file holds no LyCORIS modules");let o=[],s=[],a=0;for(let[i,u]of n){if(u.has("lokr_t1")||u.has("lokr_t2"))throw new A(`LoKr ${i} uses Tucker factors, which only convolutions have`);let d=us(i,"w1",u),l=us(i,"w2",u);for(let k of[d,l])if(k.kind==="lowRank"&&k.rank!==t.linearDim)throw new A(`LoKr ${i} has rank ${k.rank}, but lokr_config.linear_dim is ${t.linearDim}`);let f=d.rows*l.rows,p=d.cols*l.cols,m=t.weightDecompose?u.get("dora_scale"):void 0;if(t.weightDecompose&&m===void 0)throw new A(`LoKr ${i} has no dora_scale, but lokr_config sets weight_decompose`);if(m!==void 0){let[k,E]=_r(m);if(k!==f||E!==1)throw new A(`LoKr ${i}.dora_scale is [${m.shape.join(", ")}], expected [${f}, 1]`)}let c=d.kind==="full"&&l.kind==="full"?1:t.linearAlpha/t.linearDim,h=Fi.exec(i),w=h?.[2],g=h?.[3],_=w!==void 0&&g!==void 0&&Mi[w]?.includes(g),b=[...u.values()].filter(k=>!k.name.endsWith(".alpha")&&(m!==void 0||!k.name.endsWith(".dora_scale"))),y={lycorisName:i,layerIndex:_?Number.parseInt(h?.[1]??"",10):void 0,moduleName:_?`${w}.${g}`:void 0,w1:d,w2:l,outFeatures:f,inFeatures:p,scale:c,doraScale:m,tensors:b};(_?o:s).push(y),a+=b.reduce((k,E)=>k+J(E.shape)*4,0)}return{config:t,tensorPath:e,modules:o,unmapped:s,weightBytesF32:a}}async function Ct(r,e={}){let t=e.tensorFile??Lt,n=await ee(r,t,{...e.signal===void 0?{}:{signal:e.signal}});return ls(n,t)}var Pi=/^(?:base_model\.model\.)?(?:decoder\.)?layers\.(\d+)\.(.+)\.(lora_A\.weight|lora_B\.weight|lora_B\.bias|lora_magnitude_vector(?:\.weight)?)$/,ps=["self_attn.q_proj","self_attn.k_proj","self_attn.v_proj","self_attn.o_proj","cross_attn.q_proj","cross_attn.k_proj","cross_attn.v_proj","cross_attn.o_proj","mlp.gate_proj","mlp.up_proj","mlp.down_proj"];function fs(r){let[e,t]=r.shape;if(r.shape.length!==2||e===void 0||t===void 0)throw new A(`LoRA tensor ${r.name} must be 2D, got shape [${r.shape.join(", ")}]`);return[e,t]}function ms(r,e,t="adapter_model.safetensors"){let n=ds(r);if(n.useDora&&n.loraBias)throw new A("PEFT does not combine use_dora with lora_bias");let o=new Map;for(let d of e.tensors.values()){let l=Pi.exec(d.name),[,f,p,m]=l??[];if(f===void 0||p===void 0||m===void 0)throw new A(`LoRA file has ${d.name}, which is not a LoRA factor of a DiT layer`);if(!ps.includes(p))throw new A(`LoRA adapts ${p}, which is not one of the DiT layer's linears`);let c=Number.parseInt(f,10),h=o.get(c)??new Map;o.set(c,h);let w=h.get(p)??{};h.set(p,w),m==="lora_A.weight"?w.loraA=d:m==="lora_B.weight"?w.loraB=d:m==="lora_B.bias"?w.loraBias=d:w.magnitude=d}if(o.size===0)throw new A(`No compatible LoRA tensors found in adapter header (${e.tensors.size} total tensors)`);let s=new Map,a=[],i=0,u=0;for(let[d,l]of o.entries()){let f=new Map,p=[],m=0;for(let[c,h]of l.entries()){if(!h.loraA)throw new A(`Layer ${d} module ${c} is missing lora_A weight`);if(!h.loraB)throw new A(`Layer ${d} module ${c} is missing lora_B weight`);let{loraA:w,loraB:g,loraBias:_,magnitude:b}=h,[y,k]=fs(w),[E,S]=fs(g),{rank:N,scaling:v}=is(n,`layers.${d}.${c}`);if(y!==N||S!==N)throw new A(`LoRA tensor rank mismatch in ${c}: expected rank ${N} but A.shape=[${w.shape.join(", ")}] B.shape=[${g.shape.join(", ")}]`);if(_!==void 0&&(_.shape.length!==1||_.shape[0]!==E))throw new A(`${_.name} is [${_.shape.join(", ")}], expected [${E}]`);if(n.useDora!==(b!==void 0))throw new A(n.useDora?`Layer ${d} module ${c} has no DoRA magnitude, but use_dora is set`:`${b?.name??c} is a DoRA magnitude, but use_dora is not set`);if(b!==void 0&&b.shape.join()!==String(E))throw new A(`${b.name} is [${b.shape.join(", ")}], expected [${E}]`);f.set(c,{moduleName:c,loraA:w,loraB:g,loraBias:_,magnitude:b,inFeatures:k,outFeatures:E,rank:N,scale:v});let T=[w,g,_,b].filter(L=>L!==void 0);p.push(...T),a.push(...T),i+=1;let I=T.reduce((L,F)=>L+J(F.shape)*4,0);m+=I,u+=I}s.set(d,{layerIndex:d,modules:f,tensors:p,weightBytesF32:m})}return{config:n,tensorPath:t,layers:s,allTensors:a,targetCount:i,weightBytesF32:u}}async function qn(r,e={}){let t=e.configFile??"adapter_config.json",n=e.tensorFile??"adapter_model.safetensors",o=await r.readJson(t,e.signal),s=await ee(r,n,{...e.signal===void 0?{}:{signal:e.signal}});return ms(o,s,n)}function Di(r,e){let t={...gt},n=typeof e=="function"?e(r):e??{},o=r,s=[];for(let[a,i]of Object.entries(n)){let u=o[a];if(typeof u!="number"){s.push(`${a} is not a limit this adapter reports`);continue}if(!Number.isSafeInteger(i)||i<0){s.push(`${a} must be a non-negative integer, not ${i}`);continue}if(a.startsWith("min"))i<u?s.push(`${a}: requested ${i}, adapter minimum ${u}`):t[a]=i;else{let d=Math.max(t[a]??0,i);d>u?s.push(`${a}: requested ${d}, adapter maximum ${u}`):t[a]=d}}if(s.length>0)throw new Re(`This GPU cannot provide the requested limits: ${s.join("; ")}`,s);return t}async function hs(r={}){let e=r.gpu??globalThis.navigator?.gpu;if(e===void 0)throw new Xe("This browser does not expose WebGPU (navigator.gpu is undefined).");let t=await e.requestAdapter(r.powerPreference===void 0?{}:{powerPreference:r.powerPreference});if(t===null)throw new Xe("No WebGPU adapter is available on this system.");let n=t.features,o=t.info,s=po({adapter:o===void 0?void 0:{vendor:o.vendor,architecture:o.architecture,device:o.device,description:o.description,label:lo(o)},features:n,limits:t.limits});if(!s.supported)throw new Re(`This GPU does not meet the ACE-Step runtime requirements: ${s.reasons.join("; ")}`,s.reasons);let a=Pt.filter(d=>n.has(d)),i=Di(t.limits,r.requiredLimits),u=await t.requestDevice({...r.label===void 0?{}:{label:r.label},requiredFeatures:a,requiredLimits:i});if(r.onUncapturedError!==void 0){let d=r.onUncapturedError;u.addEventListener("uncapturederror",l=>{d(l.error)})}return{device:u,report:s,enabledFeatures:a,lost:u.lost,destroy:()=>{u.destroy()}}}function Oi(r){return r==="f16"?2:4}var Ui=1024*1024;function Gi(r,e,t,n){let o=J(t),s=o*_e(e);if(r.byteLength!==s)throw new x("INVALID_CHECKPOINT",`${n}: ${t.join("\xD7")} of ${e} needs ${s} bytes, got ${r.byteLength}`);return o}function zi(r,e,t,n,o,s){let a=_e(e),i=r.byteOffset+n*a;if(e==="BF16"){let u=new Uint16Array(o);return new Uint8Array(u.buffer).set(new Uint8Array(r.buffer,i,o*2)),t==="f32"?ie(u,new Float32Array(s,0,o)):Gr(u,new Uint16Array(s,0,o))}if(e==="F16"&&t==="f32"){let u=new Uint16Array(o);return new Uint8Array(u.buffer).set(new Uint8Array(r.buffer,i,o*2)),Ut(u,new Float32Array(s,0,o))}if(e==="F32"&&t==="f32")return new Uint8Array(r.buffer,i,o*4);if(e==="F16"&&t==="f16")return new Uint8Array(r.buffer,i,o*2);throw new x("INVALID_CHECKPOINT",`Converting ${e} to ${t} is not implemented`)}function br(r,e,t){let n=t.name??"tensor";if(!Ur(t.sourceDtype))throw new x("INVALID_CHECKPOINT",`${n}: ${t.sourceDtype} cannot be uploaded to a GPU buffer`);let o=Gi(e,t.sourceDtype,t.shape,n),s=Oi(t.precision),a=Math.ceil(o*s/4)*4,i=r.limits.maxBufferSize;if(a>i)throw new x("DEVICE_LIMIT_EXCEEDED",`${n}: needs a ${a}-byte buffer, device allows ${i}`);let u=r.createBuffer({label:n,size:a,usage:t.usage??GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST|GPUBufferUsage.COPY_SRC}),d=t.chunkElements??Ui;if(d<=0||d%2!==0)throw new x("INTERNAL_INVARIANT","chunkElements must be positive and even");let l=new ArrayBuffer(Math.min(d,o)*4);try{for(let f=0;f<o;f+=d){t.signal?.throwIfAborted();let p=Math.min(d,o-f),m=zi(e,t.sourceDtype,t.precision,f,p,l),c=Math.ceil(p*s/4)*4;r.queue.writeBuffer(u,f*s,m.buffer,m.byteOffset,Math.min(c,a-f*s)),t.onProgress?.(f+p,o)}}catch(f){throw u.destroy(),f}return{name:n,buffer:u,precision:t.precision,shape:t.shape,elementCount:o,byteLength:a}}var le=class{device;weights=new Map;disposed=!1;constructor(e){this.device=e}get size(){return this.weights.size}get byteLength(){let e=0;for(let t of this.weights.values())e+=t.byteLength;return e}has(e){return this.weights.has(e)}get(e){return this.weights.get(e)}names(){return[...this.weights.keys()]}upload(e,t,n){if(this.disposed)throw new x("INTERNAL_INVARIANT","This weight store has been disposed");if(this.weights.has(e))throw new x("INTERNAL_INVARIANT",`Weight ${e} is already uploaded`);let o=br(this.device,t,{...n,name:e});return this.weights.set(e,o),o}release(e){let t=this.weights.get(e);return t===void 0?!1:(t.buffer.destroy(),this.weights.delete(e),!0)}dispose(){for(let e of this.weights.values())e.buffer.destroy();this.weights.clear(),this.disposed=!0}};async function he(r,e,t){let n=r.createBuffer({label:"readback",size:t,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ});try{let o=r.createCommandEncoder({label:"readback"});return o.copyBufferToBuffer(e,0,n,0,t),r.queue.submit([o.finish()]),await n.mapAsync(GPUMapMode.READ),new Uint8Array(n.getMappedRange().slice(0))}finally{n.destroy()}}var fe=class{device;modules=new Map;pipelines=new Map;constructor(e){this.device=e}get size(){return this.pipelines.size}module(e,t){let n=this.modules.get(t);if(n!==void 0)return n;let o=this.device.createShaderModule({label:e,code:t});return this.modules.set(t,o),o}pipeline(e,t,n="main"){let o=`${n}::${t}`,s=this.pipelines.get(o);if(s!==void 0)return s;let a=this.device.createComputePipeline({label:e,layout:"auto",compute:{module:this.module(e,t),entryPoint:n}});return this.pipelines.set(o,a),a}clear(){this.pipelines.clear(),this.modules.clear()}};function gs(r,e,t){let n=Math.min(r.limits.maxStorageBufferBindingSize,r.limits.maxBufferSize);if(e>n)throw new Re(`${t} needs ${e} bytes, above this device's ${n}-byte storage binding. Request higher limits (requestAceDevice's requiredLimits) or use a shorter input.`,[`${t}: ${e} > ${n}`])}function R(r,e,t){let n=Math.max(4,Math.ceil(e.byteLength/4)*4);gs(r,n,t);let o=r.createBuffer({label:t,size:n,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST|GPUBufferUsage.COPY_SRC});return r.queue.writeBuffer(o,0,e.buffer,e.byteOffset,e.byteLength),o}function P(r,e,t){let n=Math.max(4,e*4);return gs(r,n,t),r.createBuffer({label:t,size:n,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC})}function C(r,e,t){let n=r.createBuffer({label:t,size:Math.max(16,Math.ceil(e.byteLength/16)*16),usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST});return r.queue.writeBuffer(n,0,e.buffer,e.byteOffset,e.byteLength),n}function Ne(r,e){if(e<=0)throw new x("INTERNAL_INVARIANT","perGroup must be positive");return Math.ceil(r/e)}var ut=65535;function B(r,e){let t=Ne(r,e);if(t<=ut)return[t,1,1];let n=Math.ceil(t/ut);if(n>ut)throw new x("DEVICE_LIMIT_EXCEEDED",`${r} items need more than ${ut} rows of workgroups`);return[ut,n,1]}function ws(r,e){r.setPipeline(e.pipeline),r.setBindGroup(0,e.bindGroup),r.dispatchWorkgroups(...e.workgroups)}function q(r){for(let e of r.owned)e.destroy()}function H(r,e,t="kernels"){let n=r.createCommandEncoder({label:t}),o=n.beginComputePass({label:t});for(let s of e)ws(o,s);o.end(),r.queue.submit([n.finish()])}var ge=256,Vi=`
struct Params {
  rows: u32,
  cols: u32,
  eps: f32,
  _padding: u32,
}

@group(0) @binding(0) var<storage, read> source: array<f32>;
@group(0) @binding(1) var<storage, read> weight: array<f32>;
@group(0) @binding(2) var<storage, read_write> result: array<f32>;
@group(0) @binding(3) var<uniform> params: Params;

var<workgroup> partial: array<f32, ${ge}u>;

@compute @workgroup_size(${ge})
fn main(
  @builtin(workgroup_id) group_id: vec3<u32>,
  @builtin(local_invocation_id) local_id: vec3<u32>,
) {
  let row = group_id.x;
  let lane = local_id.x;
  let width = params.cols;
  let base = row * width;

  var total = 0.0;
  if (row < params.rows) {
    for (var column = lane; column < width; column += ${ge}u) {
      let value = source[base + column];
      total += value * value;
    }
  }
  partial[lane] = total;
  workgroupBarrier();

  // The barrier sits outside the branch so control flow stays uniform.
  for (var stride = ${ge}u / 2u; stride > 0u; stride = stride >> 1u) {
    if (lane < stride) {
      partial[lane] = partial[lane] + partial[lane + stride];
    }
    workgroupBarrier();
  }

  if (row >= params.rows) {
    return;
  }

  let scale = inverseSqrt(partial[0] / f32(width) + params.eps);
  for (var column = lane; column < width; column += ${ge}u) {
    result[base + column] = source[base + column] * scale * weight[column];
  }
}
`;function K(r,e,t,n){let o=r.pipeline("rmsnorm",Vi),s=new ArrayBuffer(16),a=new Uint32Array(s),i=new Float32Array(s);a[0]=t.rows,a[1]=t.cols,i[2]=n;let u=C(r.device,new Uint8Array(s),"rmsnorm.params");return{label:"rmsnorm",pipeline:o,bindGroup:r.device.createBindGroup({label:"rmsnorm",layout:o.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:e.source}},{binding:1,resource:{buffer:e.weight}},{binding:2,resource:{buffer:e.result}},{binding:3,resource:{buffer:u}}]}),workgroups:[t.rows,1,1],owned:[u]}}var ct=64,ji=`
struct Params {
  rows: u32,
  in_features: u32,
  out_features: u32,
  use_bias: u32,
}

@group(0) @binding(0) var<storage, read> source: array<f32>;
@group(0) @binding(1) var<storage, read> weight: array<f32>;
@group(0) @binding(2) var<storage, read> bias: array<f32>;
@group(0) @binding(3) var<storage, read_write> result: array<f32>;
@group(0) @binding(4) var<uniform> params: Params;

@compute @workgroup_size(${ct})
fn main(
  @builtin(global_invocation_id) global_id: vec3<u32>,
  @builtin(num_workgroups) groups: vec3<u32>,
) {
  let index = global_id.x + global_id.y * groups.x * ${ct}u;
  let total = params.rows * params.out_features;
  if (index >= total) {
    return;
  }

  let row = index / params.out_features;
  let feature = index % params.out_features;
  let source_base = row * params.in_features;
  let weight_base = feature * params.in_features;

  var sum = 0.0;
  for (var k = 0u; k < params.in_features; k += 1u) {
    sum += source[source_base + k] * weight[weight_base + k];
  }
  if (params.use_bias != 0u) {
    sum += bias[feature];
  }
  result[index] = sum;
}
`;function D(r,e,t,n){let o=r.pipeline("linear",ji),s=Uint32Array.from([t.rows,t.inFeatures,t.outFeatures,n?1:0]),a=C(r.device,s,"linear.params");return{label:"linear",pipeline:o,bindGroup:r.device.createBindGroup({label:"linear",layout:o.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:e.source}},{binding:1,resource:{buffer:e.weight}},{binding:2,resource:{buffer:e.bias}},{binding:3,resource:{buffer:e.result}},{binding:4,resource:{buffer:a}}]}),workgroups:B(t.rows*t.outFeatures,ct),owned:[a]}}var Wi=`
struct Params {
  rows: u32,
  in_features: u32,
  out_features: u32,
  chunk_features: u32,
  first_feature: u32,
  use_bias: u32,
}
@group(0) @binding(0) var<storage, read> source: array<f32>;
@group(0) @binding(1) var<storage, read> weight: array<f32>;
@group(0) @binding(2) var<storage, read> bias: array<f32>;
@group(0) @binding(3) var<storage, read_write> result: array<f32>;
@group(0) @binding(4) var<uniform> params: Params;

@compute @workgroup_size(${ct})
fn main(
  @builtin(global_invocation_id) global_id: vec3<u32>,
  @builtin(num_workgroups) groups: vec3<u32>,
) {
  let index = global_id.x + global_id.y * groups.x * ${ct}u;
  if (index >= params.rows * params.chunk_features) { return; }
  let row = index / params.chunk_features;
  let local_feature = index % params.chunk_features;
  let feature = params.first_feature + local_feature;
  let source_base = row * params.in_features;
  let weight_base = local_feature * params.in_features;
  var sum = 0.0;
  for (var k = 0u; k < params.in_features; k += 1u) {
    sum += source[source_base + k] * weight[weight_base + k];
  }
  if (params.use_bias != 0u) { sum += bias[feature]; }
  result[row * params.out_features + feature] = sum;
}
`;function qi(r,e){for(;e!==0;)[r,e]=[e,r%e];return r}function _s(r,e,t,n,o=r.device.limits.maxStorageBufferBindingSize){let s=t.inFeatures*4,a=t.outFeatures*s,i=Math.min(o,r.device.limits.maxStorageBufferBindingSize);if(a<=i)return[D(r,e,t,n)];let u=r.device.limits.minStorageBufferOffsetAlignment,d=u/qi(u,s),l=Math.floor(Math.floor(i/s)/d)*d;if(l<1)throw new x("DEVICE_LIMIT_EXCEEDED","Linear weight row exceeds storage binding limit");let f=r.pipeline("linear.outputChunk",Wi),p=[];for(let m=0;m<t.outFeatures;m+=l){let c=Math.min(l,t.outFeatures-m),h=C(r.device,Uint32Array.from([t.rows,t.inFeatures,t.outFeatures,c,m,n?1:0,0,0]),"linear.outputChunk.params");p.push({label:"linear.outputChunk",pipeline:f,bindGroup:r.device.createBindGroup({label:"linear.outputChunk",layout:f.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:e.source}},{binding:1,resource:{buffer:e.weight,offset:m*s,size:c*s}},{binding:2,resource:{buffer:e.bias}},{binding:3,resource:{buffer:e.result}},{binding:4,resource:{buffer:h}}]}),workgroups:B(t.rows*c,ct),owned:[h]})}return p}var Hn=64,Hi=`
struct Params {
  first_rows: u32,
  total_rows: u32,
  width: u32,
  _pad: u32,
}

@group(0) @binding(0) var<storage, read> first: array<f32>;
@group(0) @binding(1) var<storage, read> second: array<f32>;
@group(0) @binding(2) var<storage, read> order: array<u32>;
@group(0) @binding(3) var<storage, read_write> result: array<f32>;
@group(0) @binding(4) var<uniform> params: Params;

@compute @workgroup_size(${Hn})
fn main(
  @builtin(global_invocation_id) global_id: vec3<u32>,
  @builtin(num_workgroups) groups: vec3<u32>,
) {
  let index = global_id.x + global_id.y * groups.x * ${Hn}u;
  if (index >= params.total_rows * params.width) {
    return;
  }
  let row = index / params.width;
  let column = index % params.width;
  let source = order[row];
  if (source < params.first_rows) {
    result[index] = first[source * params.width + column];
  } else {
    result[index] = second[(source - params.first_rows) * params.width + column];
  }
}
`;function bs(r,e,t,n,o){let s=t.length+n.length;if(!Number.isSafeInteger(o)||o<1||s<1)throw new x("INTERNAL_INVARIANT","Invalid sequence packing shape");let a=Yt(t,n),i=r.device,u=i.createBuffer({label:"pack.order",size:Math.max(4,a.order.byteLength),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});i.queue.writeBuffer(u,0,a.order);let d=C(i,Uint32Array.from([t.length,s,o,0]),"pack.params"),l=r.pipeline("pack",Hi);return{dispatch:{label:"pack",pipeline:l,bindGroup:i.createBindGroup({label:"pack",layout:l.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:e.first}},{binding:1,resource:{buffer:e.second}},{binding:2,resource:{buffer:u}},{binding:3,resource:{buffer:e.result}},{binding:4,resource:{buffer:d}}]}),workgroups:B(s*o,Hn),owned:[u,d]},mask:a.mask}}var lt=64,Ki=`
// A single u32, deliberately. A vec3<u32> padding member looks harmless but
// carries 16-byte alignment, which pushes the struct to 32 bytes and silently
// invalidates a 16-byte binding.
struct Params {
  count: u32,
}

@group(0) @binding(0) var<storage, read> source: array<f32>;
@group(0) @binding(1) var<storage, read_write> result: array<f32>;
@group(0) @binding(2) var<uniform> params: Params;

@compute @workgroup_size(${lt})
fn main(
  @builtin(global_invocation_id) global_id: vec3<u32>,
  @builtin(num_workgroups) groups: vec3<u32>,
) {
  let index = global_id.x + global_id.y * groups.x * ${lt}u;
  if (index >= params.count) {
    return;
  }
  let value = source[index];
  result[index] = value / (1.0 + exp(-value));
}
`,Qi=`
// A single u32, deliberately. A vec3<u32> padding member looks harmless but
// carries 16-byte alignment, which pushes the struct to 32 bytes and silently
// invalidates a 16-byte binding.
struct Params {
  count: u32,
}

@group(0) @binding(0) var<storage, read> gate: array<f32>;
@group(0) @binding(1) var<storage, read> up: array<f32>;
@group(0) @binding(2) var<storage, read_write> result: array<f32>;
@group(0) @binding(3) var<uniform> params: Params;

@compute @workgroup_size(${lt})
fn main(
  @builtin(global_invocation_id) global_id: vec3<u32>,
  @builtin(num_workgroups) groups: vec3<u32>,
) {
  let index = global_id.x + global_id.y * groups.x * ${lt}u;
  if (index >= params.count) {
    return;
  }
  let value = gate[index];
  result[index] = (value / (1.0 + exp(-value))) * up[index];
}
`;function ys(r,e,t){return C(r.device,Uint32Array.from([e]),t)}function Kn(r,e,t){let n=r.pipeline("silu",Ki),o=ys(r,t,"silu.params");return{label:"silu",pipeline:n,bindGroup:r.device.createBindGroup({label:"silu",layout:n.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:e.source}},{binding:1,resource:{buffer:e.result}},{binding:2,resource:{buffer:o}}]}),workgroups:B(t,lt),owned:[o]}}function ft(r,e,t){let n=r.pipeline("swiglu",Qi),o=ys(r,t,"swiglu.params");return{label:"swiglu",pipeline:n,bindGroup:r.device.createBindGroup({label:"swiglu",layout:n.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:e.gate}},{binding:1,resource:{buffer:e.up}},{binding:2,resource:{buffer:e.result}},{binding:3,resource:{buffer:o}}]}),workgroups:B(t,lt),owned:[o]}}var Qn=64,Xi=`
struct Params {
  position_divisor: u32,
  seq: u32,
  head_dim: u32,
  total: u32,
}

@group(0) @binding(0) var<storage, read> source: array<f32>;
@group(0) @binding(1) var<storage, read> cos_table: array<f32>;
@group(0) @binding(2) var<storage, read> sin_table: array<f32>;
@group(0) @binding(3) var<storage, read_write> result: array<f32>;
@group(0) @binding(4) var<uniform> params: Params;

@compute @workgroup_size(${Qn})
fn main(
  @builtin(global_invocation_id) global_id: vec3<u32>,
  @builtin(num_workgroups) groups: vec3<u32>,
) {
  let index = global_id.x + global_id.y * groups.x * ${Qn}u;
  if (index >= params.total) {
    return;
  }

  let head_dim = params.head_dim;
  let half = head_dim / 2u;
  let lane = index % head_dim;
  // position_divisor selects the layout: head_dim for [heads, seq, headDim],
  // heads * head_dim for [seq, heads, headDim]. Both reduce to this one
  // expression, so no transpose is needed to feed either.
  let position = (index / params.position_divisor) % params.seq;
  let table = position * head_dim + lane;

  // rotate_half: the first half takes the negated second half, the second
  // half takes the first.
  var partner: f32;
  if (lane < half) {
    partner = -source[index + half];
  } else {
    partner = source[index - half];
  }

  result[index] = source[index] * cos_table[table] + partner * sin_table[table];
}
`;function Ie(r,e,t,n="head-major",o=t.seq){let s=r.pipeline("rope",Xi),a=t.heads*t.seq*t.headDim,i=n==="head-major"?t.headDim:t.heads*t.headDim,u=C(r.device,Uint32Array.from([i,o,t.headDim,a]),"rope.params");return{label:"rope",pipeline:s,bindGroup:r.device.createBindGroup({label:"rope",layout:s.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:e.source}},{binding:1,resource:{buffer:e.cos}},{binding:2,resource:{buffer:e.sin}},{binding:3,resource:{buffer:e.result}},{binding:4,resource:{buffer:u}}]}),workgroups:B(a,Qn),owned:[u]}}var As=64,xs=256;function Yi(r){if(!Number.isInteger(r)||r<=0||r>xs)throw new x("INTERNAL_INVARIANT",`Attention head dimension ${r} is outside 1..${xs}`);return`
struct Params {
  heads: u32,
  kv_heads: u32,
  groups: u32,
  seq: u32,
  key_seq: u32,
  head_dim: u32,
  mask_mode: u32,
  sliding_window: u32,
  scaling: f32,
  _pad0: u32,
  _pad1: u32,
  _pad2: u32,
}

@group(0) @binding(0) var<storage, read> query: array<f32>;
@group(0) @binding(1) var<storage, read> key: array<f32>;
@group(0) @binding(2) var<storage, read> value: array<f32>;
@group(0) @binding(3) var<storage, read> mask: array<f32>;
@group(0) @binding(4) var<storage, read_write> result: array<f32>;
@group(0) @binding(5) var<uniform> params: Params;

@compute @workgroup_size(${As})
fn main(@builtin(global_invocation_id) global_id: vec3<u32>) {
  let index = global_id.x;
  if (index >= params.heads * params.seq) {
    return;
  }

  let position = index / params.heads;
  let head = index % params.heads;
  let head_dim = params.head_dim;

  // repeat_kv is a block repeat, not an interleave.
  let kv_head = head / params.groups;
  // Everything is seq-major, which is what the projections produce and what
  // the output projection consumes, so no transpose appears anywhere.
  let query_base = (position * params.heads + head) * head_dim;
  let kv_stride = params.kv_heads * head_dim;
  let kv_offset = kv_head * head_dim;

  var accumulator: array<f32, ${r}u>;
  for (var i = 0u; i < head_dim; i += 1u) {
    accumulator[i] = 0.0;
  }

  // A finite sentinel, not -inf. With -inf, a first key that is itself fully
  // masked gives exp(-inf - -inf) = exp(NaN), which poisons the whole row.
  // -1e30 is far below any real logit and keeps every rescale finite.
  var running_max = -1e30;
  var denominator = 0.0;

  // Block attention (mode 4) only visits the query's own block of
  // sliding_window keys, so its cost grows with the length, not its square.
  var key_start = 0u;
  var key_end = params.key_seq;
  if (params.mask_mode == 4u) {
    key_start = (position / params.sliding_window) * params.sliding_window;
    key_end = min(key_start + params.sliding_window, params.key_seq);
  }

  for (var key_index = key_start; key_index < key_end; key_index += 1u) {
    let key_offset = key_index * kv_stride + kv_offset;
    var dot = 0.0;
    for (var i = 0u; i < head_dim; i += 1u) {
      dot += query[query_base + i] * key[key_offset + i];
    }
    var logit = dot * params.scaling;
    // mask_mode: 0 none, 1 explicit buffer, 2 analytic sliding window,
    // 3 causal (the Qwen text encoder's self-attention; sliding_window holds
    // the cached keys ahead of the first query), 4 block (bounded above).
    if (params.mask_mode == 3u && key_index > position + params.sliding_window) {
      continue;
    }
    if (params.mask_mode == 1u) {
      logit += mask[position * params.key_seq + key_index];
    } else if (params.mask_mode == 2u) {
      let distance = max(position, key_index) - min(position, key_index);
      if (distance > params.sliding_window) {
        logit = -1e30;
      }
    }

    let next_max = max(running_max, logit);
    let rescale = exp(running_max - next_max);
    let weight = exp(logit - next_max);
    denominator = denominator * rescale + weight;
    for (var i = 0u; i < head_dim; i += 1u) {
      accumulator[i] = accumulator[i] * rescale + weight * value[key_offset + i];
    }
    running_max = next_max;
  }

  // A fully masked row leaves the denominator at zero; emit zeros rather than
  // a NaN, which is what the max-subtracted CPU reference also does.
  var inverse = 0.0;
  if (denominator > 0.0) {
    inverse = 1.0 / denominator;
  }

  let out_base = query_base;
  for (var i = 0u; i < head_dim; i += 1u) {
    result[out_base + i] = accumulator[i] * inverse;
  }
}
`}function Ke(r,e,t,n){let{heads:o,kvHeads:s,headDim:a,seq:i,keySeq:u}=t;if(o%s!==0)throw new x("INTERNAL_INVARIANT",`heads ${o} is not a multiple of kvHeads ${s}`);if(n.kind==="block"&&(!Number.isSafeInteger(n.size)||n.size<1))throw new x("INTERNAL_INVARIANT","Block attention needs a positive block size");if(n.kind==="causal"&&i+(n.offset??0)!==u)throw new x("INTERNAL_INVARIANT","Causal attention needs as many keys as cached keys plus queries");let d=r.pipeline(`attention.${a}`,Yi(a)),l=new ArrayBuffer(48),f=new Uint32Array(l),p=new Float32Array(l);f[0]=o,f[1]=s,f[2]=o/s,f[3]=i,f[4]=u,f[5]=a;let m={none:0,explicit:1,sliding:2,causal:3,block:4};f[6]=m[n.kind],f[7]=n.kind==="sliding"?n.window:n.kind==="block"?n.size:n.kind==="causal"?n.offset??0:0,p[8]=Math.pow(a,-.5);let c=C(r.device,new Uint8Array(l),"attention.params");return{label:"attention",pipeline:d,bindGroup:r.device.createBindGroup({label:"attention",layout:d.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:e.query}},{binding:1,resource:{buffer:e.key}},{binding:2,resource:{buffer:e.value}},{binding:3,resource:{buffer:e.mask}},{binding:4,resource:{buffer:e.result}},{binding:5,resource:{buffer:c}}]}),workgroups:[Ne(o*i,As),1,1],owned:[c]}}var Zi=`
struct Params {
  rows: u32,
  cols: u32,
  eps: f32,
  scale_offset: u32,
  shift_offset: u32,
  _pad0: u32,
  _pad1: u32,
  _pad2: u32,
}

@group(0) @binding(0) var<storage, read> source: array<f32>;
@group(0) @binding(1) var<storage, read> weight: array<f32>;
@group(0) @binding(2) var<storage, read> modulation: array<f32>;
@group(0) @binding(3) var<storage, read_write> result: array<f32>;
@group(0) @binding(4) var<uniform> params: Params;

var<workgroup> partial: array<f32, ${ge}u>;

@compute @workgroup_size(${ge})
fn main(
  @builtin(workgroup_id) group_id: vec3<u32>,
  @builtin(local_invocation_id) local_id: vec3<u32>,
) {
  let row = group_id.x;
  let lane = local_id.x;
  let width = params.cols;
  let base = row * width;

  var total = 0.0;
  if (row < params.rows) {
    for (var column = lane; column < width; column += ${ge}u) {
      let value = source[base + column];
      total += value * value;
    }
  }
  partial[lane] = total;
  workgroupBarrier();

  for (var stride = ${ge}u / 2u; stride > 0u; stride = stride >> 1u) {
    if (lane < stride) {
      partial[lane] = partial[lane] + partial[lane + stride];
    }
    workgroupBarrier();
  }

  if (row >= params.rows) {
    return;
  }

  let scale = inverseSqrt(partial[0] / f32(width) + params.eps);
  for (var column = lane; column < width; column += ${ge}u) {
    let normalized = source[base + column] * scale * weight[column];
    let gain = modulation[params.scale_offset + column];
    let bias = modulation[params.shift_offset + column];
    result[base + column] = normalized * (1.0 + gain) + bias;
  }
}
`,Xn=64,Ji=`
struct Params {
  count: u32,
  cols: u32,
  gate_offset: u32,
  use_gate: u32,
}

@group(0) @binding(0) var<storage, read> delta: array<f32>;
@group(0) @binding(1) var<storage, read> modulation: array<f32>;
@group(0) @binding(2) var<storage, read_write> hidden: array<f32>;
@group(0) @binding(3) var<uniform> params: Params;

@compute @workgroup_size(${Xn})
fn main(
  @builtin(global_invocation_id) global_id: vec3<u32>,
  @builtin(num_workgroups) groups: vec3<u32>,
) {
  let index = global_id.x + global_id.y * groups.x * ${Xn}u;
  if (index >= params.count) {
    return;
  }
  var contribution = delta[index];
  if (params.use_gate != 0u) {
    contribution = contribution * modulation[params.gate_offset + (index % params.cols)];
  }
  hidden[index] = hidden[index] + contribution;
}
`,ye={shiftMsa:0,scaleMsa:1,gateMsa:2,shiftMlp:3,scaleMlp:4,gateMlp:5};function $t(r,e,t,n,o){let s=r.pipeline("ada-rmsnorm",Zi),a=new ArrayBuffer(32),i=new Uint32Array(a),u=new Float32Array(a);i[0]=t.rows,i[1]=t.cols,u[2]=n,i[3]=o.scale*t.cols,i[4]=o.shift*t.cols;let d=C(r.device,new Uint8Array(a),"ada-rmsnorm.params");return{label:"ada-rmsnorm",pipeline:s,bindGroup:r.device.createBindGroup({label:"ada-rmsnorm",layout:s.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:e.source}},{binding:1,resource:{buffer:e.weight}},{binding:2,resource:{buffer:e.modulation}},{binding:3,resource:{buffer:e.result}},{binding:4,resource:{buffer:d}}]}),workgroups:[t.rows,1,1],owned:[d]}}function xe(r,e,t,n){let o=r.pipeline("residual",Ji),s=t.rows*t.cols,a=C(r.device,Uint32Array.from([s,t.cols,n===void 0?0:n*t.cols,n===void 0?0:1]),"residual.params");return{label:n===void 0?"residual":"residual.gated",pipeline:o,bindGroup:r.device.createBindGroup({label:"residual",layout:o.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:e.delta}},{binding:1,resource:{buffer:e.modulation}},{binding:2,resource:{buffer:e.hidden}},{binding:3,resource:{buffer:a}}]}),workgroups:B(s,Xn),owned:[a]}}var we=64,ed=`
struct Params {
  patches: u32,
  in_channels: u32,
  out_channels: u32,
  patch_size: u32,
}

@group(0) @binding(0) var<storage, read> source: array<f32>;
@group(0) @binding(1) var<storage, read> weight: array<f32>;
@group(0) @binding(2) var<storage, read> bias: array<f32>;
@group(0) @binding(3) var<storage, read_write> result: array<f32>;
@group(0) @binding(4) var<uniform> params: Params;

@compute @workgroup_size(${we})
fn main(
  @builtin(global_invocation_id) global_id: vec3<u32>,
  @builtin(num_workgroups) groups: vec3<u32>,
) {
  let index = global_id.x + global_id.y * groups.x * ${we}u;
  if (index >= params.patches * params.out_channels) {
    return;
  }
  let patch_index = index / params.out_channels;
  let channel = index % params.out_channels;

  var sum = bias[channel];
  let weight_base = channel * params.in_channels * params.patch_size;
  for (var in_channel = 0u; in_channel < params.in_channels; in_channel += 1u) {
    for (var step = 0u; step < params.patch_size; step += 1u) {
      let frame = patch_index * params.patch_size + step;
      sum += source[frame * params.in_channels + in_channel]
           * weight[weight_base + in_channel * params.patch_size + step];
    }
  }
  result[index] = sum;
}
`,td=`
struct Params {
  patches: u32,
  in_channels: u32,
  out_channels: u32,
  patch_size: u32,
}

@group(0) @binding(0) var<storage, read> source: array<f32>;
@group(0) @binding(1) var<storage, read> weight: array<f32>;
@group(0) @binding(2) var<storage, read> bias: array<f32>;
@group(0) @binding(3) var<storage, read_write> result: array<f32>;
@group(0) @binding(4) var<uniform> params: Params;

@compute @workgroup_size(${we})
fn main(
  @builtin(global_invocation_id) global_id: vec3<u32>,
  @builtin(num_workgroups) groups: vec3<u32>,
) {
  let index = global_id.x + global_id.y * groups.x * ${we}u;
  let frames = params.patches * params.patch_size;
  if (index >= frames * params.out_channels) {
    return;
  }
  let frame = index / params.out_channels;
  let channel = index % params.out_channels;
  let patch_index = frame / params.patch_size;
  let step = frame % params.patch_size;

  var sum = bias[channel];
  for (var in_channel = 0u; in_channel < params.in_channels; in_channel += 1u) {
    sum += source[patch_index * params.in_channels + in_channel]
         * weight[(in_channel * params.out_channels + channel) * params.patch_size + step];
  }
  result[index] = sum;
}
`,rd=`
struct Params {
  frames: u32,
  context_channels: u32,
  latent_channels: u32,
  _pad: u32,
}

@group(0) @binding(0) var<storage, read> context: array<f32>;
@group(0) @binding(1) var<storage, read> latent: array<f32>;
@group(0) @binding(2) var<storage, read_write> result: array<f32>;
@group(0) @binding(3) var<uniform> params: Params;

@compute @workgroup_size(${we})
fn main(
  @builtin(global_invocation_id) global_id: vec3<u32>,
  @builtin(num_workgroups) groups: vec3<u32>,
) {
  let total_channels = params.context_channels + params.latent_channels;
  let index = global_id.x + global_id.y * groups.x * ${we}u;
  if (index >= params.frames * total_channels) {
    return;
  }
  let frame = index / total_channels;
  let channel = index % total_channels;
  if (channel < params.context_channels) {
    result[index] = context[frame * params.context_channels + channel];
  } else {
    result[index] = latent[frame * params.latent_channels + (channel - params.context_channels)];
  }
}
`,nd=`
struct Params {
  count: u32,
  cols: u32,
}

@group(0) @binding(0) var<storage, read> lhs: array<f32>;
@group(0) @binding(1) var<storage, read> rhs: array<f32>;
@group(0) @binding(2) var<storage, read_write> result: array<f32>;
@group(0) @binding(3) var<uniform> params: Params;

@compute @workgroup_size(${we})
fn main(
  @builtin(global_invocation_id) global_id: vec3<u32>,
  @builtin(num_workgroups) groups: vec3<u32>,
) {
  let index = global_id.x + global_id.y * groups.x * ${we}u;
  if (index >= params.count) {
    return;
  }
  result[index] = lhs[index] + rhs[index % params.cols];
}
`;function ks(r,e,t,n,o,s){let a=r.pipeline(e,t),i=C(r.device,o,`${e}.params`);return{label:e,pipeline:a,bindGroup:r.device.createBindGroup({label:e,layout:a.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:n.source}},{binding:1,resource:{buffer:n.weight}},{binding:2,resource:{buffer:n.bias}},{binding:3,resource:{buffer:n.result}},{binding:4,resource:{buffer:i}}]}),workgroups:B(s,we),owned:[i]}}function Ss(r,e,t){let n=t.frames/t.patchSize;return ks(r,"patchify",ed,e,Uint32Array.from([n,t.inChannels,t.outChannels,t.patchSize]),n*t.outChannels)}function Es(r,e,t){return ks(r,"unpatchify",td,e,Uint32Array.from([t.frames,t.inChannels,t.outChannels,t.patchSize]),t.frames*t.patchSize*t.outChannels)}function vs(r,e,t){let n=r.pipeline("concat",rd),o=t.contextChannels+t.latentChannels,s=C(r.device,Uint32Array.from([t.frames,t.contextChannels,t.latentChannels,0]),"concat.params");return{label:"concat",pipeline:n,bindGroup:r.device.createBindGroup({label:"concat",layout:n.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:e.context}},{binding:1,resource:{buffer:e.latent}},{binding:2,resource:{buffer:e.result}},{binding:3,resource:{buffer:s}}]}),workgroups:B(t.frames*o,we),owned:[s]}}function Rt(r,e,t,n){let o=r.pipeline("broadcast-add",nd),s=C(r.device,Uint32Array.from([t,n]),"broadcast-add.params");return{label:"broadcast-add",pipeline:o,bindGroup:r.device.createBindGroup({label:"broadcast-add",layout:o.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:e.lhs}},{binding:1,resource:{buffer:e.rhs}},{binding:2,resource:{buffer:e.result}},{binding:3,resource:{buffer:s}}]}),workgroups:B(t,we),owned:[s]}}var ne=64,od=`
struct Params {
  in_channels: u32,
  out_channels: u32,
  in_frames: u32,
  out_frames: u32,
  kernel_size: u32,
  stride: u32,
  padding: u32,
  dilation: u32,
  use_bias: u32,
  first_out_channel: u32,
  _pad1: u32,
  _pad2: u32,
}

@group(0) @binding(0) var<storage, read> source: array<f32>;
@group(0) @binding(1) var<storage, read> weight: array<f32>;
@group(0) @binding(2) var<storage, read> bias: array<f32>;
@group(0) @binding(3) var<storage, read_write> result: array<f32>;
@group(0) @binding(4) var<uniform> params: Params;

@compute @workgroup_size(${ne})
fn main(
  @builtin(global_invocation_id) global_id: vec3<u32>,
  @builtin(num_workgroups) groups: vec3<u32>,
) {
  let index = global_id.x + global_id.y * groups.x * ${ne}u;
  if (index >= params.out_channels * params.out_frames) {
    return;
  }
  // out_channel indexes this dispatch's weight rows; a split weight's second
  // half starts at first_out_channel in the bias and the result.
  let out_channel = index / params.out_frames;
  let position = index % params.out_frames;

  var sum = 0.0;
  if (params.use_bias != 0u) {
    sum = bias[params.first_out_channel + out_channel];
  }

  // Signed arithmetic, because a padded window starts before frame zero.
  let start = i32(position * params.stride) - i32(params.padding);
  for (var in_channel = 0u; in_channel < params.in_channels; in_channel += 1u) {
    let weight_base = (out_channel * params.in_channels + in_channel) * params.kernel_size;
    let source_base = in_channel * params.in_frames;
    for (var tap = 0u; tap < params.kernel_size; tap += 1u) {
      let frame = start + i32(tap * params.dilation);
      if (frame < 0 || frame >= i32(params.in_frames)) {
        continue;
      }
      sum += source[source_base + u32(frame)] * weight[weight_base + tap];
    }
  }
  result[index + params.first_out_channel * params.out_frames] = sum;
}
`,sd=`
struct Params {
  in_channels: u32,
  out_channels: u32,
  in_frames: u32,
  out_frames: u32,
  kernel_size: u32,
  stride: u32,
  padding: u32,
  use_bias: u32,
  split_channel: u32,
}

@group(0) @binding(0) var<storage, read> source: array<f32>;
@group(0) @binding(1) var<storage, read> weight: array<f32>;
@group(0) @binding(2) var<storage, read> bias: array<f32>;
@group(0) @binding(3) var<storage, read_write> result: array<f32>;
@group(0) @binding(4) var<uniform> params: Params;
@group(0) @binding(5) var<storage, read> weight2: array<f32>;

@compute @workgroup_size(${ne})
fn main(
  @builtin(global_invocation_id) global_id: vec3<u32>,
  @builtin(num_workgroups) groups: vec3<u32>,
) {
  let index = global_id.x + global_id.y * groups.x * ${ne}u;
  if (index >= params.out_channels * params.out_frames) {
    return;
  }
  let out_channel = index / params.out_frames;
  let position = index % params.out_frames;

  var sum = 0.0;
  if (params.use_bias != 0u) {
    sum = bias[out_channel];
  }

  let shifted = i32(position) + i32(params.padding);
  for (var tap = 0u; tap < params.kernel_size; tap += 1u) {
    let numerator = shifted - i32(tap);
    if (numerator < 0) {
      continue;
    }
    // Only taps that land exactly on a stride boundary contribute.
    if (u32(numerator) % params.stride != 0u) {
      continue;
    }
    let in_frame = u32(numerator) / params.stride;
    if (in_frame >= params.in_frames) {
      continue;
    }
    for (var in_channel = 0u; in_channel < params.in_channels; in_channel += 1u) {
      var value = 0.0;
      if (in_channel < params.split_channel) {
        let weight_base = (in_channel * params.out_channels + out_channel) * params.kernel_size;
        value = weight[weight_base + tap];
      } else {
        let weight_base = ((in_channel - params.split_channel) * params.out_channels + out_channel) * params.kernel_size;
        value = weight2[weight_base + tap];
      }
      sum += source[in_channel * params.in_frames + in_frame] * value;
    }
  }
  result[index] = sum;
}
`,ad=`
struct Params {
  channels: u32,
  frames: u32,
}

@group(0) @binding(0) var<storage, read> source: array<f32>;
@group(0) @binding(1) var<storage, read> alpha: array<f32>;
@group(0) @binding(2) var<storage, read> beta: array<f32>;
@group(0) @binding(3) var<storage, read_write> result: array<f32>;
@group(0) @binding(4) var<uniform> params: Params;

@compute @workgroup_size(${ne})
fn main(
  @builtin(global_invocation_id) global_id: vec3<u32>,
  @builtin(num_workgroups) groups: vec3<u32>,
) {
  let index = global_id.x + global_id.y * groups.x * ${ne}u;
  if (index >= params.channels * params.frames) {
    return;
  }
  let channel = index / params.frames;
  let value = source[index];
  let a = exp(alpha[channel]);
  let b = exp(beta[channel]);
  let sine = sin(a * value);
  result[index] = value + sine * sine / (b + 1e-9);
}
`,id=`
struct Params {
  channels: u32,
  in_frames: u32,
  out_frames: u32,
  trim: u32,
}

@group(0) @binding(0) var<storage, read> skip: array<f32>;
@group(0) @binding(1) var<storage, read> delta: array<f32>;
@group(0) @binding(2) var<storage, read_write> result: array<f32>;
@group(0) @binding(3) var<uniform> params: Params;

@compute @workgroup_size(${ne})
fn main(
  @builtin(global_invocation_id) global_id: vec3<u32>,
  @builtin(num_workgroups) groups: vec3<u32>,
) {
  let index = global_id.x + global_id.y * groups.x * ${ne}u;
  if (index >= params.channels * params.out_frames) {
    return;
  }
  let channel = index / params.out_frames;
  let position = index % params.out_frames;
  let skip_index = channel * params.in_frames + position + params.trim;
  result[index] = skip[skip_index] + delta[index];
}
`;function De(r,e,t){let n=r.pipeline("vae-conv1d",od),o=Uint32Array.from([t.inChannels,t.outChannels,t.inFrames,t.outFrames,t.kernelSize,t.stride??1,t.padding??0,t.dilation??1,t.useBias?1:0,t.firstOutChannel??0,0,0]),s=C(r.device,o,"vae-conv1d.params"),a=t.outChannels*t.outFrames;return{label:"vae-conv1d",pipeline:n,bindGroup:r.device.createBindGroup({label:"vae-conv1d",layout:n.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:e.source}},{binding:1,resource:{buffer:e.weight}},{binding:2,resource:{buffer:e.bias}},{binding:3,resource:{buffer:e.result}},{binding:4,resource:{buffer:s}}]}),workgroups:B(a,ne),owned:[s]}}function Ns(r,e,t){let n=t.splitChannel??t.outChannels;return e.weight2===void 0||n>=t.outChannels?[De(r,e,t)]:[De(r,e,{...t,outChannels:n,firstOutChannel:0}),De(r,{...e,weight:e.weight2},{...t,outChannels:t.outChannels-n,firstOutChannel:n})]}function Is(r,e,t){let n=r.pipeline("vae-conv-transpose1d",sd),o=Uint32Array.from([t.inChannels,t.outChannels,t.inFrames,t.outFrames,t.kernelSize,t.stride??1,t.padding??0,t.useBias?1:0,t.splitChannel??t.inChannels]),s=C(r.device,o,"vae-convT.params"),a=t.outChannels*t.outFrames;return{label:"vae-conv-transpose1d",pipeline:n,bindGroup:r.device.createBindGroup({label:"vae-conv-transpose1d",layout:n.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:e.source}},{binding:1,resource:{buffer:e.weight}},{binding:2,resource:{buffer:e.bias}},{binding:3,resource:{buffer:e.result}},{binding:4,resource:{buffer:s}},{binding:5,resource:{buffer:e.weight2??e.weight}}]}),workgroups:B(a,ne),owned:[s]}}function Ae(r,e,t,n){let o=r.pipeline("vae-snake",ad),s=C(r.device,Uint32Array.from([t,n]),"vae-snake.params");return{label:"vae-snake",pipeline:o,bindGroup:r.device.createBindGroup({label:"vae-snake",layout:o.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:e.source}},{binding:1,resource:{buffer:e.alpha}},{binding:2,resource:{buffer:e.beta}},{binding:3,resource:{buffer:e.result}},{binding:4,resource:{buffer:s}}]}),workgroups:B(t*n,ne),owned:[s]}}function yr(r,e,t,n,o){let s=r.pipeline("vae-crop-add",id),a=Math.floor((n-o)/2),i=C(r.device,Uint32Array.from([t,n,o,a]),"vae-crop-add.params");return{label:"vae-crop-add",pipeline:s,bindGroup:r.device.createBindGroup({label:"vae-crop-add",layout:s.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:e.skip}},{binding:1,resource:{buffer:e.delta}},{binding:2,resource:{buffer:e.result}},{binding:3,resource:{buffer:i}}]}),workgroups:B(t*o,ne),owned:[i]}}var dd=`
struct Params {
  frames: u32,
  latent_channels: u32,
  sample_mode: u32,
  _pad0: u32,
}

@group(0) @binding(0) var<storage, read> source: array<f32>;
@group(0) @binding(1) var<storage, read> noise: array<f32>;
@group(0) @binding(2) var<storage, read_write> latent: array<f32>;
@group(0) @binding(3) var<uniform> params: Params;

@compute @workgroup_size(${ne})
fn main(
  @builtin(global_invocation_id) global_id: vec3<u32>,
  @builtin(num_workgroups) groups: vec3<u32>,
) {
  let index = global_id.x + global_id.y * groups.x * ${ne}u;
  let total = params.frames * params.latent_channels;
  if (index >= total) {
    return;
  }
  let frame = index / params.latent_channels;
  let channel = index % params.latent_channels;

  let mean = source[channel * params.frames + frame];
  if (params.sample_mode == 0u) {
    latent[index] = mean;
  } else {
    let scale_idx = (params.latent_channels + channel) * params.frames + frame;
    let scale = source[scale_idx];
    var stdev: f32;
    if (scale > 20.0) {
      stdev = scale + 1e-4;
    } else {
      stdev = log(1.0 + exp(scale)) + 1e-4;
    }
    latent[index] = mean + stdev * noise[index];
  }
}
`;function Ts(r,e,t,n=64,o=!1){let s=r.pipeline("vae-extract-latent",dd),a=C(r.device,Uint32Array.from([t,n,o?1:0,0]),"vae-extract-latent.params"),i=t*n,u=[a],d=e.noise;return d===void 0&&(d=R(r.device,new Float32Array(1),"vae-extract.noNoise"),u.push(d)),{label:"vae-extract-latent",pipeline:s,bindGroup:r.device.createBindGroup({label:"vae-extract-latent",layout:s.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:e.source}},{binding:1,resource:{buffer:d}},{binding:2,resource:{buffer:e.latent}},{binding:3,resource:{buffer:a}}]}),workgroups:B(i,ne),owned:u}}var xr=64,ud=`
struct Params {
  frames: u32,
  channels: u32,
  timestep: f32,
  delta: f32,
  low_strength: f32,
  high_strength: f32,
  pix_strength: f32,
  mode: u32,
}
@group(0) @binding(0) var<storage, read> latent: array<f32>;
@group(0) @binding(1) var<storage, read> velocity: array<f32>;
@group(0) @binding(2) var<storage, read_write> result: array<f32>;
@group(0) @binding(3) var<uniform> params: Params;

@compute @workgroup_size(${xr})
fn main(@builtin(global_invocation_id) global_id: vec3<u32>) {
  let index = global_id.x;
  if (index >= params.frames * params.channels) { return; }
  let frame = index / params.channels;
  let channel = index % params.channels;
  let next = latent[index] - velocity[index] * params.delta;
  if (params.mode == 0u) { result[index] = next; return; }
  let clean = latent[index] - velocity[index] * params.timestep;
  let difference = next - clean;
  if (params.mode == 4u) {
    result[index] = next + params.pix_strength * difference;
    return;
  }
  let pair = select(frame - 1u, frame + 1u, frame % 2u == 0u);
  var paired_difference = 0.0;
  if (pair < params.frames) {
    let pair_index = pair * params.channels + channel;
    let pair_next = latent[pair_index] - velocity[pair_index] * params.delta;
    let pair_clean = latent[pair_index] - velocity[pair_index] * params.timestep;
    paired_difference = pair_next - pair_clean;
  }
  let low = (difference + paired_difference) * 0.5;
  let high = difference - low;
  result[index] = next + params.low_strength * low + params.high_strength * high;
}
`,cd=`
struct Params { frames: u32, channels: u32 }
@group(0) @binding(0) var<storage, read> source: array<f32>;
@group(0) @binding(1) var<storage, read_write> result: array<f32>;
@group(0) @binding(2) var<uniform> params: Params;
@compute @workgroup_size(${xr})
fn main(@builtin(global_invocation_id) global_id: vec3<u32>) {
  let index = global_id.x;
  if (index >= params.frames * params.channels) { return; }
  let channel = index / params.frames;
  let frame = index % params.frames;
  result[index] = source[frame * params.channels + channel];
}
`;function Ls(r,e,t){let n=t.dcw??st();if(n.wavelet!=="haar"&&cr(n))throw new Error(`DCW wavelet "${n.wavelet}" is not implemented; only haar is`);let o=cr(n)?n.mode==="low"?1:n.mode==="high"?2:n.mode==="double"?3:4:0,s=new ArrayBuffer(32),a=new DataView(s);a.setUint32(0,t.frames,!0),a.setUint32(4,t.channels,!0),a.setFloat32(8,t.timestep,!0),a.setFloat32(12,t.delta,!0),a.setFloat32(16,o===1||o===3?t.timestep*n.scaler:0,!0),a.setFloat32(20,o===2?(1-t.timestep)*n.scaler:o===3?(1-t.timestep)*n.highScaler:0,!0),a.setFloat32(24,n.scaler,!0),a.setUint32(28,o,!0);let i=C(r.device,new Uint8Array(s),"turbo-step.params"),u=r.pipeline("turbo-step",ud);return{label:"turbo-step",pipeline:u,bindGroup:r.device.createBindGroup({label:"turbo-step",layout:u.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:e.latent}},{binding:1,resource:{buffer:e.velocity}},{binding:2,resource:{buffer:e.result}},{binding:3,resource:{buffer:i}}]}),workgroups:[Ne(t.frames*t.channels,xr),1,1],owned:[i]}}function Cs(r,e,t,n,o){let s=C(r.device,Uint32Array.from([n,o]),"frame-to-channel.params"),a=r.pipeline("frame-to-channel",cd);return{label:"frame-to-channel",pipeline:a,bindGroup:r.device.createBindGroup({label:"frame-to-channel",layout:a.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:e}},{binding:1,resource:{buffer:t}},{binding:2,resource:{buffer:s}}]}),workgroups:[Ne(n*o,xr),1,1],owned:[s]}}var Yn=64,ep=`
struct Params {
  count: u32,
  scale: f32,
}
@group(0) @binding(0) var<storage, read> cond: array<f32>;
@group(0) @binding(1) var<storage, read> uncond: array<f32>;
@group(0) @binding(2) var<storage, read_write> result: array<f32>;
@group(0) @binding(3) var<uniform> params: Params;

@compute @workgroup_size(${Yn})
fn main(@builtin(global_invocation_id) global_id: vec3<u32>) {
  let index = global_id.x;
  if (index >= params.count) { return; }
  let v_cond = cond[index];
  let v_uncond = uncond[index];
  result[index] = v_uncond + params.scale * (v_cond - v_uncond);
}
`;var ld=`
struct Params {
  frames: u32,
  channels: u32,
  scale: f32,
  momentum: f32,
  norm_threshold: f32,
  eta: f32,
}
@group(0) @binding(0) var<storage, read> cond: array<f32>;
@group(0) @binding(1) var<storage, read> uncond: array<f32>;
@group(0) @binding(2) var<storage, read_write> running: array<f32>;
@group(0) @binding(3) var<storage, read_write> result: array<f32>;
@group(0) @binding(4) var<uniform> params: Params;

@compute @workgroup_size(${Yn})
fn main(@builtin(global_invocation_id) global_id: vec3<u32>) {
  let channel = global_id.x;
  if (channel >= params.channels) { return; }

  var diff_squared = 0.0;
  var cond_squared = 0.0;
  var dot_product = 0.0;
  for (var frame = 0u; frame < params.frames; frame += 1u) {
    let index = frame * params.channels + channel;
    let difference = cond[index] - uncond[index] + params.momentum * running[index];
    running[index] = difference;
    diff_squared += difference * difference;
    let conditional = cond[index];
    cond_squared += conditional * conditional;
    dot_product += difference * conditional;
  }

  let diff_norm = sqrt(diff_squared);
  let clip = select(1.0, min(1.0, params.norm_threshold / max(diff_norm, 1e-12)),
    params.norm_threshold > 0.0);
  // torch.nn.functional.normalize uses eps=1e-12. A zero conditional vector
  // therefore has a zero parallel component, never a division by zero.
  let cond_norm = max(sqrt(cond_squared), 1e-12);
  let parallel_factor = clip * dot_product / (cond_norm * cond_norm);
  for (var frame = 0u; frame < params.frames; frame += 1u) {
    let index = frame * params.channels + channel;
    let parallel = parallel_factor * cond[index];
    let update = clip * running[index] + (params.eta - 1.0) * parallel;
    result[index] = cond[index] + (params.scale - 1.0) * update;
  }
}
`;function $s(r,e,t){let n=new ArrayBuffer(32),o=new DataView(n);o.setUint32(0,t.frames,!0),o.setUint32(4,t.channels,!0),o.setFloat32(8,t.scale,!0),o.setFloat32(12,t.momentum,!0),o.setFloat32(16,t.normThreshold,!0),o.setFloat32(20,t.eta,!0);let s=C(r.device,new Uint8Array(n),"apg.uniform"),a=r.pipeline("apg.combine",ld),i=r.device.createBindGroup({label:"apg.bindGroup",layout:a.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:e.cond}},{binding:1,resource:{buffer:e.uncond}},{binding:2,resource:{buffer:e.running}},{binding:3,resource:{buffer:e.result}},{binding:4,resource:{buffer:s}}]});return{label:"apg.combine",pipeline:a,bindGroup:i,workgroups:[Ne(t.channels,Yn),1,1],owned:[s]}}var fd=`
struct RepaintParams {
  tAfterStep: f32,
  frames: u32,
  channels: u32,
  _padding: u32,
}

@group(0) @binding(0) var<uniform> params: RepaintParams;
@group(0) @binding(1) var<storage, read> mask: array<u32>;
@group(0) @binding(2) var<storage, read> cleanSrc: array<f32>;
@group(0) @binding(3) var<storage, read> noise: array<f32>;
@group(0) @binding(4) var<storage, read_write> xt: array<f32>;

@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) id: vec3<u32>) {
  let idx = id.x;
  let total = params.frames * params.channels;
  if (idx >= total) { return; }

  let frame = idx / params.channels;
  let isRepaint = mask[frame] != 0u;

  if (!isRepaint) {
    let t = params.tAfterStep;
    let zt = t * noise[idx] + (1.0 - t) * cleanSrc[idx];
    xt[idx] = zt;
  }
}
`,pd=`
struct BlendParams {
  frames: u32,
  channels: u32,
}

@group(0) @binding(0) var<uniform> params: BlendParams;
@group(0) @binding(1) var<storage, read> softMask: array<f32>;
@group(0) @binding(2) var<storage, read> cleanSrc: array<f32>;
@group(0) @binding(3) var<storage, read_write> xGen: array<f32>;

@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) id: vec3<u32>) {
  let idx = id.x;
  let total = params.frames * params.channels;
  if (idx >= total) { return; }

  let frame = idx / params.channels;
  let m = softMask[frame];
  xGen[idx] = m * xGen[idx] + (1.0 - m) * cleanSrc[idx];
}
`;function Rs(r,e){let t=r.pipeline("repaint_step_injection",fd,"main"),n=e.frames*e.channels,o=new ArrayBuffer(16),s=new DataView(o);s.setFloat32(0,e.tAfterStep,!0),s.setUint32(4,e.frames,!0),s.setUint32(8,e.channels,!0),s.setUint32(12,0,!0);let a=C(r.device,new Uint8Array(o),"repaint_injection.uniforms"),i=r.device.createBindGroup({layout:t.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:a}},{binding:1,resource:{buffer:e.maskBuffer}},{binding:2,resource:{buffer:e.cleanSrcBuffer}},{binding:3,resource:{buffer:e.noiseBuffer}},{binding:4,resource:{buffer:e.xtBuffer}}],label:"repaint_injection.bindGroup"}),u=[Math.ceil(n/64),1,1];return{label:"repaint.step_injection",pipeline:t,bindGroup:i,workgroups:u,owned:[a]}}function Bs(r,e){let t=r.pipeline("repaint_boundary_blend",pd,"main"),n=e.frames*e.channels,o=new ArrayBuffer(8),s=new DataView(o);s.setUint32(0,e.frames,!0),s.setUint32(4,e.channels,!0);let a=C(r.device,new Uint8Array(o),"repaint_blend.uniforms"),i=r.device.createBindGroup({layout:t.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:a}},{binding:1,resource:{buffer:e.softMaskBuffer}},{binding:2,resource:{buffer:e.cleanSrcBuffer}},{binding:3,resource:{buffer:e.xGenBuffer}}],label:"repaint_blend.bindGroup"}),u=[Math.ceil(n/64),1,1];return{label:"repaint.boundary_blend",pipeline:t,bindGroup:i,workgroups:u,owned:[a]}}var Zn=64,md=`
struct Params {
  rows: u32,
  rank: u32,
  out_features: u32,
  scale: f32,
  has_bias: u32,
  _pad0: u32,
  _pad1: u32,
  _pad2: u32,
}

@group(0) @binding(0) var<storage, read> intermediate: array<f32>;
@group(0) @binding(1) var<storage, read> lora_b: array<f32>;
@group(0) @binding(2) var<storage, read> bias: array<f32>;
@group(0) @binding(3) var<storage, read_write> result: array<f32>;
@group(0) @binding(4) var<uniform> params: Params;

@compute @workgroup_size(${Zn})
fn main(
  @builtin(global_invocation_id) global_id: vec3<u32>,
  @builtin(num_workgroups) groups: vec3<u32>,
) {
  let index = global_id.x + global_id.y * groups.x * ${Zn}u;
  let total = params.rows * params.out_features;
  if (index >= total) {
    return;
  }

  let row = index / params.out_features;
  let feature = index % params.out_features;
  let inter_base = row * params.rank;
  let b_base = feature * params.rank;

  var sum = 0.0;
  for (var k = 0u; k < params.rank; k += 1u) {
    sum += intermediate[inter_base + k] * lora_b[b_base + k];
  }
  if (params.has_bias != 0u) {
    sum += bias[feature];
  }
  result[index] += params.scale * sum;
}
`;function Fs(r,e,t,n){let{rows:o,rank:s,outFeatures:a}=t,i=r.pipeline("linear_lora_accumulate",md),u=new Uint32Array(new Float32Array([n]).buffer)[0]??0,d=C(r.device,new Uint32Array([o,s,a,u,e.bias===void 0?0:1,0,0,0]),"linear_lora_params"),l=[d],f=e.bias;f===void 0&&(f=R(r.device,new Float32Array(1),"linear_lora_no_bias"),l.push(f));let p=r.device.createBindGroup({label:"linear_lora_bind_group",layout:i.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:e.intermediate}},{binding:1,resource:{buffer:e.loraB}},{binding:2,resource:{buffer:f}},{binding:3,resource:{buffer:e.result}},{binding:4,resource:{buffer:d}}]}),m=o*a;return{label:"linear_lora_accumulate",pipeline:i,bindGroup:p,workgroups:B(m,Zn),owned:l}}var Jn=64,hd=`
  let index = global_id.x + global_id.y * groups.x * ${Jn}u;`,Ar=`@compute @workgroup_size(${Jn})
fn main(
  @builtin(global_invocation_id) global_id: vec3<u32>,
  @builtin(num_workgroups) groups: vec3<u32>,
) {${hd}`,gd=`
struct Params {
  rows: u32,
  dims: u32,
  _pad0: u32,
  _pad1: u32,
}

@group(0) @binding(0) var<storage, read> projected: array<f32>;
@group(0) @binding(1) var<storage, read> levels: array<f32>;
@group(0) @binding(2) var<storage, read_write> codes: array<f32>;
@group(0) @binding(3) var<storage, read_write> indices: array<u32>;
@group(0) @binding(4) var<uniform> params: Params;

${Ar}
  if (index >= params.rows) {
    return;
  }
  var code_index = 0u;
  var basis = 1u;
  for (var d = 0u; d < params.dims; d += 1u) {
    let level = levels[d];
    let clamp_value = 1.0 + 1.0 / (level - 1.0);
    let soft = tanh(projected[index * params.dims + d] / clamp_value) * clamp_value;
    let bounded = clamp(soft, -1.0, 1.0);
    let bracket = floor((level - 1.0) * (bounded + 1.0) / 2.0 + 0.5);
    codes[index * params.dims + d] = 2.0 / (level - 1.0) * bracket - 1.0;
    code_index += u32(bracket) * basis;
    basis *= u32(level);
  }
  indices[index] = code_index;
}
`,eo=`
struct Params {
  blocks: u32,
  block: u32,
  width: u32,
  _pad: u32,
}`,wd=`${eo}

@group(0) @binding(0) var<storage, read> source: array<f32>;
@group(0) @binding(1) var<storage, read> token: array<f32>;
@group(0) @binding(2) var<storage, read_write> result: array<f32>;
@group(0) @binding(3) var<uniform> params: Params;

${Ar}
  let span = params.block + 1u;
  if (index >= params.blocks * span * params.width) {
    return;
  }
  let row = index / params.width;
  let column = index % params.width;
  let block = row / span;
  let position = row % span;
  if (position == 0u) {
    result[index] = token[column];
  } else {
    result[index] = source[(block * params.block + position - 1u) * params.width + column];
  }
}
`,_d=`${eo}

@group(0) @binding(0) var<storage, read> source: array<f32>;
@group(0) @binding(1) var<storage, read_write> result: array<f32>;
@group(0) @binding(2) var<uniform> params: Params;

${Ar}
  if (index >= params.blocks * params.width) {
    return;
  }
  let block = index / params.width;
  let column = index % params.width;
  result[index] = source[block * params.block * params.width + column];
}
`,bd=`${eo}

@group(0) @binding(0) var<storage, read> source: array<f32>;
@group(0) @binding(1) var<storage, read> tokens: array<f32>;
@group(0) @binding(2) var<storage, read_write> result: array<f32>;
@group(0) @binding(3) var<uniform> params: Params;

${Ar}
  if (index >= params.blocks * params.block * params.width) {
    return;
  }
  let row = index / params.width;
  let column = index % params.width;
  let block = row / params.block;
  let position = row % params.block;
  result[index] = source[block * params.width + column] + tokens[position * params.width + column];
}
`;function kr(r,e,t,n,o,s){let a=r.pipeline(e,t),i=C(r.device,o,`${e}.params`);return{label:e,pipeline:a,bindGroup:r.device.createBindGroup({label:e,layout:a.getBindGroupLayout(0),entries:[...n,i].map((u,d)=>({binding:d,resource:{buffer:u}}))}),workgroups:B(s,Jn),owned:[i]}}function Ms(r,e,t,n){return kr(r,"fsq",gd,[e.projected,e.levels,e.codes,e.indices],Uint32Array.from([t,n,0,0]),t)}function Ps(r,e,t,n,o){return kr(r,"prepend-token",wd,[e.source,e.token,e.result],Uint32Array.from([t,n,o,0]),t*(n+1)*o)}function Ds(r,e,t,n,o){return kr(r,"first-of-block",_d,[e.source,e.result],Uint32Array.from([t,n,o,0]),t*o)}function Os(r,e,t,n,o){return kr(r,"expand-add",bd,[e.source,e.tokens,e.result],Uint32Array.from([t,n,o,0]),t*n*o)}var to=64,yd=`
struct Params {
  rows: u32,
  a: u32,
  b: u32,
  c: u32,
  scale: f32,
  _pad0: u32,
  _pad1: u32,
  _pad2: u32,
}

@group(0) @binding(0) var<storage, read> t: array<f32>;
@group(0) @binding(1) var<storage, read> w1: array<f32>;
@group(0) @binding(2) var<storage, read_write> result: array<f32>;
@group(0) @binding(3) var<uniform> params: Params;

@compute @workgroup_size(${to})
fn main(
  @builtin(global_invocation_id) global_id: vec3<u32>,
  @builtin(num_workgroups) groups: vec3<u32>,
) {
  let index = global_id.x + global_id.y * groups.x * ${to}u;
  let width = params.a * params.c;
  if (index >= params.rows * width) {
    return;
  }
  let row = index / width;
  let feature = index % width;
  let p = feature / params.c;
  let q = feature % params.c;
  let base = row * params.b * params.c + q;
  var sum = 0.0;
  for (var i = 0u; i < params.b; i += 1u) {
    sum += w1[p * params.b + i] * t[base + i * params.c];
  }
  result[index] += params.scale * sum;
}
`;function Us(r,e,t,n){let o=r.pipeline("lokr_accumulate",yd),s=new Uint32Array(new Float32Array([n]).buffer)[0]??0,a=C(r.device,new Uint32Array([t.rows,t.a,t.b,t.c,s,0,0,0]),"lokr_accumulate.params");return{label:"lokr_accumulate",pipeline:o,bindGroup:r.device.createBindGroup({label:"lokr_accumulate",layout:o.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:e.t}},{binding:1,resource:{buffer:e.w1}},{binding:2,resource:{buffer:e.result}},{binding:3,resource:{buffer:a}}]}),workgroups:B(t.rows*t.a*t.c,to),owned:[a]}}var Qe=64,xd=`
struct Params {
  out_features: u32,
  in_features: u32,
  // LoRA: rank. LoKr: W1 is [a, b] and W2 is [c, d].
  rank: u32,
  b: u32,
  c: u32,
  d: u32,
  // 0: PEFT, magnitude / norm. 1: LyCORIS, m \xB7 (magnitude / (norm + eps) - 1) + 1.
  lycoris: u32,
  _pad: u32,
  delta_scale: f32,
  multiplier: f32,
  eps: f32,
  _pad1: f32,
}`;function Gs(r,e){return`${xd}

@group(0) @binding(0) var<storage, read> weight: array<f32>;
${r}
@group(0) @binding(3) var<storage, read> magnitude: array<f32>;
@group(0) @binding(4) var<storage, read_write> row_scale: array<f32>;
@group(0) @binding(5) var<uniform> params: Params;

var<workgroup> partial: array<f32, ${Qe}>;

@compute @workgroup_size(${Qe})
fn main(
  @builtin(workgroup_id) group_id: vec3<u32>,
  @builtin(num_workgroups) groups: vec3<u32>,
  @builtin(local_invocation_index) lane: u32,
) {
  let row = group_id.x + group_id.y * groups.x;
  // Every lane reaches the barriers; rows past the end just contribute nothing.
  var sum = 0.0;
  if (row < params.out_features) {
    for (var k = lane; k < params.in_features; k += ${Qe}u) {
      let merged = weight[row * params.in_features + k] + params.delta_scale * (${e});
      sum += merged * merged;
    }
  }
  partial[lane] = sum;
  workgroupBarrier();
  for (var stride = ${Qe/2}u; stride > 0u; stride = stride / 2u) {
    if (lane < stride) {
      partial[lane] += partial[lane + stride];
    }
    workgroupBarrier();
  }
  if (lane == 0u && row < params.out_features) {
    let norm = sqrt(partial[0]);
    if (params.lycoris == 1u) {
      row_scale[row] = params.multiplier * (magnitude[row] / (norm + params.eps) - 1.0) + 1.0;
    } else {
      row_scale[row] = magnitude[row] / norm;
    }
  }
}
`}var Ad=Gs(`@group(0) @binding(1) var<storage, read> lora_a: array<f32>;
@group(0) @binding(2) var<storage, read> lora_b: array<f32>;`,"lora_delta(row, k)").replace("var<workgroup> partial",`fn lora_delta(row: u32, k: u32) -> f32 {
  var value = 0.0;
  for (var r = 0u; r < params.rank; r += 1u) {
    value += lora_b[row * params.rank + r] * lora_a[r * params.in_features + k];
  }
  return value;
}

var<workgroup> partial`),kd=Gs(`@group(0) @binding(1) var<storage, read> w1: array<f32>;
@group(0) @binding(2) var<storage, read> w2: array<f32>;`,"w1[(row / params.c) * params.b + k / params.d] * w2[(row % params.c) * params.d + k % params.d]"),Sd=`
struct Params {
  rows: u32,
  out_features: u32,
  _pad0: u32,
  _pad1: u32,
}

@group(0) @binding(0) var<storage, read> row_scale: array<f32>;
@group(0) @binding(1) var<storage, read_write> result: array<f32>;
@group(0) @binding(2) var<uniform> params: Params;

@compute @workgroup_size(${Qe})
fn main(
  @builtin(global_invocation_id) global_id: vec3<u32>,
  @builtin(num_workgroups) groups: vec3<u32>,
) {
  let index = global_id.x + global_id.y * groups.x * ${Qe}u;
  if (index >= params.rows * params.out_features) {
    return;
  }
  result[index] *= row_scale[index % params.out_features];
}
`;function ro(r){return new Uint32Array(new Float32Array([r]).buffer)[0]??0}function zs(r,e,t,n,o){let s=t.kind==="lora",a=s?"dora_lora_norm":"dora_lokr_norm",i=r.pipeline(a,s?Ad:kd),u=[n.outFeatures,n.inFeatures,s?t.rank:0,s?0:t.b,s?0:t.c,s?0:t.d,o.style==="lycoris"?1:0,0,ro(o.deltaScale),ro(o.multiplier),ro(2**-23),0],d=C(r.device,new Uint32Array(u),`${a}.params`),[l,f]=s?[t.loraA,t.loraB]:[t.w1,t.w2],p=B(n.outFeatures,1);return{label:a,pipeline:i,bindGroup:r.device.createBindGroup({label:a,layout:i.getBindGroupLayout(0),entries:[e.weight,l,f,e.magnitude,e.rowScale,d].map((m,c)=>({binding:c,resource:{buffer:m}}))}),workgroups:p,owned:[d]}}function Vs(r,e,t){let n=r.pipeline("dora_row_scale",Sd),o=C(r.device,new Uint32Array([t.rows,t.outFeatures,0,0]),"dora_row_scale.params");return{label:"dora_row_scale",pipeline:n,bindGroup:r.device.createBindGroup({label:"dora_row_scale",layout:n.getBindGroupLayout(0),entries:[e.rowScale,e.result,o].map((s,a)=>({binding:a,resource:{buffer:s}}))}),workgroups:B(t.rows*t.outFeatures,Qe),owned:[o]}}function js(r,e){let t=[];for(let n of r??[]){if(n.scale===0)continue;let o=n.getLayer(e);o!==void 0&&t.push({layer:o,scale:n.scale,intermediateWidth:n.intermediateWidth})}return t}function Ws(r){return Math.max(0,...(r??[]).map(e=>e.intermediateWidth))}function qs(r,e,t,n,o){let s=[];for(let a of e){let i=a.layer.modules.get(t);if(i===void 0)continue;if(i.inFeatures!==o.inFeatures||i.outFeatures!==o.outFeatures)throw new x("INVALID_CHECKPOINT",`Adapter for ${t} is [${i.outFeatures}, ${i.inFeatures}], but the model's is [${o.outFeatures}, ${o.inFeatures}]`);let d=i.dora?.style==="lycoris"?i.scale:a.scale*i.scale;i.dora!==void 0&&s.push(zs(r,{weight:n.weight,magnitude:i.dora.magnitude,rowScale:n.rowScale},i,o,{style:i.dora.style,deltaScale:d,multiplier:a.scale})),i.kind==="lora"?s.push(D(r,{source:n.source,weight:i.loraA,bias:n.noBias,result:n.intermediate},{rows:o.rows,inFeatures:o.inFeatures,outFeatures:i.rank},!1),Fs(r,{intermediate:n.intermediate,loraB:i.loraB,bias:i.loraBias,result:n.result},{rows:o.rows,rank:i.rank,outFeatures:o.outFeatures},d)):s.push(D(r,{source:n.source,weight:i.w2,bias:n.noBias,result:n.intermediate},{rows:o.rows*i.b,inFeatures:i.d,outFeatures:i.c},!1),Us(r,{t:n.intermediate,w1:i.w1,result:n.result},{rows:o.rows,a:i.a,b:i.b,c:i.c},d)),i.dora!==void 0&&s.push(Vs(r,{rowScale:n.rowScale,result:n.result},{rows:o.rows,outFeatures:o.outFeatures}))}return s}var Sr=class{selfNormed;crossNormed;mlpNormed;q;k;v;qNormed;kNormed;qRoped;kRoped;context;attnOut;crossQ;crossQNormed;crossK;crossV;crossKNormed;crossContext;crossOut;gate;up;fused;mlpOut;adapterIntermediate;adapterRowScale;adapterWidth;disposed=!1;constructor(e,t,n={}){let{seq:o,encoderSeq:s,hiddenSize:a,intermediateSize:i,heads:u,kvHeads:d,headDim:l}=t,f=(p,m)=>P(e,p,`dit.${m}`);this.selfNormed=f(o*a,"selfNormed"),this.crossNormed=f(o*a,"crossNormed"),this.mlpNormed=f(o*a,"mlpNormed"),this.q=f(o*u*l,"q"),this.k=f(o*d*l,"k"),this.v=f(o*d*l,"v"),this.qNormed=f(o*u*l,"qNormed"),this.kNormed=f(o*d*l,"kNormed"),this.qRoped=f(o*u*l,"qRoped"),this.kRoped=f(o*d*l,"kRoped"),this.context=f(o*u*l,"context"),this.attnOut=f(o*a,"attnOut"),this.crossQ=f(o*u*l,"crossQ"),this.crossQNormed=f(o*u*l,"crossQNormed"),this.crossK=f(s*d*l,"crossK"),this.crossV=f(s*d*l,"crossV"),this.crossKNormed=f(s*d*l,"crossKNormed"),this.crossContext=f(o*u*l,"crossContext"),this.crossOut=f(o*a,"crossOut"),this.gate=f(o*i,"gate"),this.up=f(o*i,"up"),this.fused=f(o*i,"fused"),this.mlpOut=f(o*a,"mlpOut"),this.adapterWidth=n.adapterWidth??0,this.adapterIntermediate=f(Math.max(1,Math.max(o,s)*this.adapterWidth),"adapterIntermediate"),this.adapterRowScale=f(Math.max(a,i,u*l),"adapterRowScale")}buffers(){return[this.selfNormed,this.crossNormed,this.mlpNormed,this.q,this.k,this.v,this.qNormed,this.kNormed,this.qRoped,this.kRoped,this.context,this.attnOut,this.crossQ,this.crossQNormed,this.crossK,this.crossV,this.crossKNormed,this.crossContext,this.crossOut,this.gate,this.up,this.fused,this.mlpOut,this.adapterIntermediate,this.adapterRowScale]}dispose(){if(!this.disposed){for(let e of this.buffers())e.destroy();this.disposed=!0}}};function Hs(r,e,t,n,o){let{seq:s,encoderSeq:a,hiddenSize:i,intermediateSize:u,heads:d,kvHeads:l,headDim:f,rmsNormEps:p}=o;if(d%l!==0)throw new x("INTERNAL_INVARIANT",`heads ${d} is not a multiple of kvHeads ${l}`);let m={heads:d,kvHeads:l,headDim:f,seq:s,keySeq:s},c=[],h=n.selfMask,w=n.crossMask??{kind:"none"};for(let b of n.adapters??[])if(b.intermediateWidth>e.adapterWidth)throw new x("INTERNAL_INVARIANT",`Adapters need an intermediate ${b.intermediateWidth} wide, but the layer scratch has ${e.adapterWidth}; pass adapterWidth`);function g(b,y,k,E,S){c.push(D(r,{source:y,weight:k,bias:n.noBias,result:E},S,!1)),n.adapters!==void 0&&n.adapters.length>0&&c.push(...qs(r,n.adapters,b,{source:y,weight:k,result:E,intermediate:e.adapterIntermediate,rowScale:e.adapterRowScale,noBias:n.noBias},S))}c.push($t(r,{source:n.hidden,weight:t.selfAttnNorm,modulation:n.modulation,result:e.selfNormed},{rows:s,cols:i},p,{scale:ye.scaleMsa,shift:ye.shiftMsa})),g("self_attn.q_proj",e.selfNormed,t.selfQ,e.q,{rows:s,inFeatures:i,outFeatures:d*f}),g("self_attn.k_proj",e.selfNormed,t.selfK,e.k,{rows:s,inFeatures:i,outFeatures:l*f}),g("self_attn.v_proj",e.selfNormed,t.selfV,e.v,{rows:s,inFeatures:i,outFeatures:l*f}),c.push(K(r,{source:e.q,weight:t.selfQNorm,result:e.qNormed},{rows:s*d,cols:f},p),K(r,{source:e.k,weight:t.selfKNorm,result:e.kNormed},{rows:s*l,cols:f},p),Ie(r,{source:e.qNormed,cos:n.cos,sin:n.sin,result:e.qRoped},{heads:d,seq:s,headDim:f},"seq-major"),Ie(r,{source:e.kNormed,cos:n.cos,sin:n.sin,result:e.kRoped},{heads:l,seq:s,headDim:f},"seq-major"),Ke(r,{query:e.qRoped,key:e.kRoped,value:e.v,mask:n.maskBuffer,result:e.context},m,h)),g("self_attn.o_proj",e.context,t.selfO,e.attnOut,{rows:s,inFeatures:d*f,outFeatures:i}),c.push(xe(r,{delta:e.attnOut,modulation:n.modulation,hidden:n.hidden},{rows:s,cols:i},ye.gateMsa)),c.push(K(r,{source:n.hidden,weight:t.crossAttnNorm,result:e.crossNormed},{rows:s,cols:i},p)),g("cross_attn.q_proj",e.crossNormed,t.crossQ,e.crossQ,{rows:s,inFeatures:i,outFeatures:d*f}),g("cross_attn.k_proj",n.encoderHidden,t.crossK,e.crossK,{rows:a,inFeatures:i,outFeatures:l*f}),g("cross_attn.v_proj",n.encoderHidden,t.crossV,e.crossV,{rows:a,inFeatures:i,outFeatures:l*f}),c.push(K(r,{source:e.crossQ,weight:t.crossQNorm,result:e.crossQNormed},{rows:s*d,cols:f},p),K(r,{source:e.crossK,weight:t.crossKNorm,result:e.crossKNormed},{rows:a*l,cols:f},p),Ke(r,{query:e.crossQNormed,key:e.crossKNormed,value:e.crossV,mask:n.maskBuffer,result:e.crossContext},{heads:d,kvHeads:l,headDim:f,seq:s,keySeq:a},w)),g("cross_attn.o_proj",e.crossContext,t.crossO,e.crossOut,{rows:s,inFeatures:d*f,outFeatures:i}),c.push(xe(r,{delta:e.crossOut,modulation:n.modulation,hidden:n.hidden},{rows:s,cols:i},void 0));let _={rows:s,inFeatures:i,outFeatures:u};return c.push($t(r,{source:n.hidden,weight:t.mlpNorm,modulation:n.modulation,result:e.mlpNormed},{rows:s,cols:i},p,{scale:ye.scaleMlp,shift:ye.shiftMlp})),g("mlp.gate_proj",e.mlpNormed,t.mlpGate,e.gate,_),g("mlp.up_proj",e.mlpNormed,t.mlpUp,e.up,_),c.push(ft(r,{gate:e.gate,up:e.up,result:e.fused},s*u)),g("mlp.down_proj",e.fused,t.mlpDown,e.mlpOut,{rows:s,inFeatures:u,outFeatures:i}),c.push(xe(r,{delta:e.mlpOut,modulation:n.modulation,hidden:n.hidden},{rows:s,cols:i},ye.gateMlp)),c}function pt(r,e){let t=r%e;return t===0?r:r+(e-t)}var Er=class{joined;hidden;encoder;headNormed;headModulation;temb;timestepProj;layerModulation;layer;timestepScratch;disposed=!1;constructor(e,t,n,o={}){let{hiddenSize:s,inChannels:a,patchSize:i,numHiddenLayers:u}=t,d=pt(n.frames,i),l=d/i,f=(p,m)=>P(e,p,`dit-model.${m}`);this.joined=f(d*a,"joined"),this.hidden=f(l*s,"hidden"),this.encoder=f(n.encoderSeq*s,"encoder"),this.headNormed=f(l*s,"headNormed"),this.headModulation=f(2*s,"headModulation"),this.temb=f(s,"temb"),this.timestepProj=f(6*s,"timestepProj"),this.layerModulation=Array.from({length:u},(p,m)=>f(6*s,`modulation${m}`)),this.timestepScratch=[f(s,"t.l1"),f(s,"t.s1"),f(s,"t.temb"),f(s,"t.s2"),f(6*s,"t.proj"),f(s,"r.l1"),f(s,"r.s1"),f(s,"r.temb"),f(s,"r.s2"),f(6*s,"r.proj")],this.layer=new Sr(e,{seq:l,encoderSeq:n.encoderSeq,hiddenSize:s,intermediateSize:t.intermediateSize,heads:t.heads,kvHeads:t.kvHeads,headDim:t.headDim,rmsNormEps:t.rmsNormEps},o)}timestepBranch(e){return this.timestepScratch.slice(e*5,e*5+5)}dispose(){if(!this.disposed){for(let e of[this.joined,this.hidden,this.encoder,this.headNormed,this.headModulation,this.temb,this.timestepProj,...this.layerModulation,...this.timestepScratch])e.destroy();this.layer.dispose(),this.disposed=!0}}};function Ks(r,e,t,n,o,s){let[a,i,u,d,l]=n;return[D(r,{source:t,weight:e.linear1Weight,bias:e.linear1Bias,result:a},{rows:1,inFeatures:o,outFeatures:s},!0),Kn(r,{source:a,result:i},s),D(r,{source:i,weight:e.linear2Weight,bias:e.linear2Bias,result:u},{rows:1,inFeatures:s,outFeatures:s},!0),Kn(r,{source:u,result:d},s),..._s(r,{source:d,weight:e.timeProjWeight,bias:e.timeProjBias,result:l},{rows:1,inFeatures:s,outFeatures:6*s},!0)]}function Qs(r,e,t,n,o,s){let{hiddenSize:a,latentChannels:i,inChannels:u,patchSize:d}=o,{frames:l,encoderSeq:f,timestepChannels:p}=s,m=pt(l,d),c=[];c.push(...Ks(r,t.timeEmbed,n.timestepFrequencies,e.timestepBranch(0),p,a),...Ks(r,t.timeEmbedR,n.timestepRFrequencies,e.timestepBranch(1),p,a));let h=e.timestepBranch(0),w=e.timestepBranch(1);return c.push(Rt(r,{lhs:h[2],rhs:w[2],result:e.temb},a,a),Rt(r,{lhs:h[4],rhs:w[4],result:e.timestepProj},6*a,6*a)),c.push(vs(r,{context:n.contextLatents,latent:n.latent,result:e.joined},{frames:l,contextChannels:2*i,latentChannels:i}),Ss(r,{source:e.joined,weight:t.projInWeight,bias:t.projInBias,result:e.hidden},{frames:m,inChannels:u,outChannels:a,patchSize:d}),D(r,{source:n.encoderHidden,weight:t.conditionEmbedderWeight,bias:t.conditionEmbedderBias,result:e.encoder},{rows:f,inFeatures:o.encoderHiddenSize??a,outFeatures:a},!0)),c}function Xs(r,e,t,n,o,s,a,i,u){let{hiddenSize:d,intermediateSize:l,heads:f,kvHeads:p,headDim:m,rmsNormEps:c}=s,w={seq:pt(a.frames,s.patchSize)/s.patchSize,encoderSeq:a.encoderSeq,hiddenSize:d,intermediateSize:l,heads:f,kvHeads:p,headDim:m,rmsNormEps:c},g=e.layerModulation[i];if(g===void 0||s.layerTypes[i]===void 0)throw new x("INTERNAL_INVARIANT",`Layer ${i} is missing a resource`);let _=s.layerTypes[i]==="sliding_attention"?{kind:"sliding",window:s.slidingWindow}:{kind:"none"};return[Rt(r,{lhs:n,rhs:e.timestepProj,result:g},6*d,6*d),...Hs(r,e.layer,t,{hidden:e.hidden,encoderHidden:e.encoder,modulation:g,selfMask:_,maskBuffer:o.maskBuffer,cos:o.cos,sin:o.sin,noBias:o.noBias,adapters:u?.adapters},w)]}function Ys(r,e,t,n,o,s){let{hiddenSize:a,latentChannels:i,patchSize:u}=o,d=pt(s.frames,u)/u;return[Rt(r,{lhs:t.scaleShiftTable,rhs:e.temb,result:e.headModulation},2*a,a),$t(r,{source:e.hidden,weight:t.normOut,modulation:e.headModulation,result:e.headNormed},{rows:d,cols:a},o.rmsNormEps,{shift:ye.shiftMsa,scale:ye.scaleMsa}),Es(r,{source:e.headNormed,weight:t.projOutWeight,bias:t.projOutBias,result:n.output},{frames:d,inChannels:a,outChannels:i,patchSize:u})]}async function Zs(r,e,t={}){let n=await zn(e,t);async function o(s,a){let i=a.maxFetchBytes??Math.max(67108864,...s.map(p=>p.byteLength));if(!Number.isSafeInteger(i)||i<1)throw new x("INTERNAL_INVARIANT","maxFetchBytes must be a positive integer");if(a.maxGpuBytes!==void 0&&(!Number.isSafeInteger(a.maxGpuBytes)||a.maxGpuBytes<0))throw new x("INTERNAL_INVARIANT","maxGpuBytes must be a non-negative integer");let u=r.limits.maxBufferSize,d=r.limits.maxStorageBufferBindingSize,l=0;for(let p of s){let m=p.byteLength*(p.dtype==="BF16"?2:1);if(l+=m,m>u)throw new x("DEVICE_LIMIT_EXCEEDED",`${p.name} needs ${m} f32 bytes; this device allows ${u} per buffer`);if(m>d&&!p.name.endsWith(".time_proj.weight"))throw new x("DEVICE_LIMIT_EXCEEDED",`${p.name} needs ${m} f32 bytes; this device allows ${d} per storage binding`);if(p.byteLength>i)throw new x("DEVICE_LIMIT_EXCEEDED",`${p.name} is larger than the ${i}-byte fetch limit`)}if(a.maxGpuBytes!==void 0&&l>a.maxGpuBytes)throw new x("DEVICE_LIMIT_EXCEEDED",`ACE DiT tensor group needs ${l} f32 bytes, above the ${a.maxGpuBytes}-byte budget`);let f=new le(r);try{let p=0,m=new Map;for(let c of s){let h=n.tensorPaths.get(c.name)??n.tensorPath,w=m.get(h)??[];w.push(c),m.set(h,w)}for(let[c,h]of m)for(let w of te(h,{maxRunBytes:i})){a.signal?.throwIfAborted();let g=await e.readRange(c,w.start,w.endExclusive,a.signal);if(g.byteLength!==w.endExclusive-w.start)throw new x("INVALID_CHECKPOINT",`ACE DiT ${c} range ${w.start}..${w.endExclusive} returned ${g.byteLength} bytes`);for(let _ of w.tensors)a.signal?.throwIfAborted(),f.upload(_.name,new Uint8Array(g,_.byteStart-w.start,_.byteLength),{precision:"f32",shape:_.shape,sourceDtype:_.dtype,...a.signal===void 0?{}:{signal:a.signal}}),p+=_.byteLength*(_.dtype==="BF16"?2:1),a.onProgress?.(p,l,_.name)}return{store:f,at:c=>{let h=f.get(c);if(h===void 0)throw new x("INTERNAL_INVARIANT",`ACE DiT weight ${c} was not uploaded`);return h.buffer}}}catch(p){throw f.dispose(),p}}return{descriptor:n,loadLayer:async(s,a={})=>{let i=n.layerWeights[s];if(!Number.isSafeInteger(s)||i===void 0)throw new x("INTERNAL_INVARIANT",`Invalid ACE DiT layer index ${s}`);let{store:u,at:d}=await o(i,a),l=`decoder.layers.${s}.`,f={selfAttnNorm:d(`${l}self_attn_norm.weight`),selfQ:d(`${l}self_attn.q_proj.weight`),selfK:d(`${l}self_attn.k_proj.weight`),selfV:d(`${l}self_attn.v_proj.weight`),selfO:d(`${l}self_attn.o_proj.weight`),selfQNorm:d(`${l}self_attn.q_norm.weight`),selfKNorm:d(`${l}self_attn.k_norm.weight`),crossAttnNorm:d(`${l}cross_attn_norm.weight`),crossQ:d(`${l}cross_attn.q_proj.weight`),crossK:d(`${l}cross_attn.k_proj.weight`),crossV:d(`${l}cross_attn.v_proj.weight`),crossO:d(`${l}cross_attn.o_proj.weight`),crossQNorm:d(`${l}cross_attn.q_norm.weight`),crossKNorm:d(`${l}cross_attn.k_norm.weight`),mlpNorm:d(`${l}mlp_norm.weight`),mlpGate:d(`${l}mlp.gate_proj.weight`),mlpUp:d(`${l}mlp.up_proj.weight`),mlpDown:d(`${l}mlp.down_proj.weight`)},p=!1;return{index:s,weights:f,scaleShiftTable:d(`${l}scale_shift_table`),dispose:()=>{p||(u.dispose(),p=!0)}}},loadModelHead:async(s={})=>{let{store:a,at:i}=await o(n.modelWeights,s),u=f=>{let p=`decoder.${f}.`;return{linear1Weight:i(`${p}linear_1.weight`),linear1Bias:i(`${p}linear_1.bias`),linear2Weight:i(`${p}linear_2.weight`),linear2Bias:i(`${p}linear_2.bias`),timeProjWeight:i(`${p}time_proj.weight`),timeProjBias:i(`${p}time_proj.bias`)}},d={timeEmbed:u("time_embed"),timeEmbedR:u("time_embed_r"),projInWeight:i("decoder.proj_in.1.weight"),projInBias:i("decoder.proj_in.1.bias"),projOutWeight:i("decoder.proj_out.1.weight"),projOutBias:i("decoder.proj_out.1.bias"),conditionEmbedderWeight:i("decoder.condition_embedder.weight"),conditionEmbedderBias:i("decoder.condition_embedder.bias"),normOut:i("decoder.norm_out.weight"),scaleShiftTable:i("decoder.scale_shift_table")},l=!1;return{weights:d,dispose:()=>{l||(a.dispose(),l=!0)}}}}}function Js(r){return r.reduce((e,t)=>e+t.byteLength*(t.dtype==="BF16"?2:1),0)}async function ea(r,e,t,n,o,s={}){let a=e.descriptor.ditConfig,i=Js(e.descriptor.modelWeights),u=Math.max(...e.descriptor.layerWeights.map(Js));if(s.maxResidentWeightBytes!==void 0&&(!Number.isSafeInteger(s.maxResidentWeightBytes)||s.maxResidentWeightBytes<0))throw new x("INTERNAL_INVARIANT","maxResidentWeightBytes must be a non-negative integer");if(s.maxResidentWeightBytes!==void 0&&i+u>s.maxResidentWeightBytes)throw new x("DEVICE_LIMIT_EXCEEDED",`Streaming DiT weights need ${i+u} resident bytes, above the ${s.maxResidentWeightBytes}-byte budget`);let d=async(p,m)=>{try{s.signal?.throwIfAborted(),H(r.device,p,m),await r.device.queue.onSubmittedWorkDone(),s.signal?.throwIfAborted()}finally{for(let c of p)q(c)}},l=p=>({...s.signal===void 0?{}:{signal:s.signal},...s.maxFetchBytes===void 0?{}:{maxFetchBytes:s.maxFetchBytes},onProgress:(m,c,h)=>s.onProgress?.(p,m,c,h)}),f=await e.loadModelHead(l("head"));try{await d(Qs(r,t,f.weights,n,a,o),"ace.dit.prelude");for(let p=0;p<a.numHiddenLayers;p+=1){s.signal?.throwIfAborted();let m=await e.loadLayer(p,l(p)),c=js(s.adapters,p);try{await d(Xs(r,t,m.weights,m.scaleShiftTable,n,a,o,p,{adapters:c}),`ace.dit.layer.${p}`)}finally{m.dispose()}s.onLayerComplete?.(p,a.numHiddenLayers)}await d(Ys(r,t,f.weights,n,a,o),"ace.dit.head")}finally{f.dispose()}}async function ta(r,e){let{frames:t,channels:n,schedule:o}=e;if(!Number.isSafeInteger(t)||t<=0||!Number.isSafeInteger(n)||n<=0)throw new x("INTERNAL_INVARIANT","Sampler frames and channels must be positive integers");if(o.length===0||o.some(_=>!Number.isFinite(_)))throw new x("INTERNAL_INVARIANT","SFT schedule must contain finite timesteps");if(e.noise.length!==t*n)throw new x("INTERNAL_INVARIANT",`Noise holds ${e.noise.length} values, expected ${t*n}`);if(e.initialLatent!==void 0&&e.initialLatent.length!==t*n)throw new x("INTERNAL_INVARIANT",`Initial latent holds ${e.initialLatent.length} values, expected ${t*n}`);let s=e.velocityFrames??t;if(!Number.isSafeInteger(s)||s<t)throw new x("INTERNAL_INVARIANT","velocityFrames must cover all latent frames");let a=r.device,i=e.dcw??st(),u=e.guidance,d=e.repaint,l=d?.injectionRatio??.5,f=fr(l*o.length),p=R(a,e.initialLatent??e.noise,"sft.latent.0"),m=P(a,t*n,"sft.latent.1"),c=R(a,new Float32Array(s*n),"sft.condVelocity"),h=u?R(a,new Float32Array(s*n),"sft.uncondVelocity"):void 0,w=u?P(a,s*n,"sft.guidedVelocity"):void 0,g=d?R(a,e.noise,"sft.repaintNoise"):void 0;try{try{for(let y=0;y<o.length;y+=1){e.signal?.throwIfAborted();let k=o[y];await e.predictVelocity(p,k,y,c,"cond"),e.signal?.throwIfAborted();let E=c;if(u!==void 0&&h!==void 0&&w!==void 0&&u.shouldEvaluateUncond(k,y,o.length)){await e.predictVelocity(p,k,y,h,"uncond"),e.signal?.throwIfAborted();let v=u.combine(r,{condVelocity:c,uncondVelocity:h,timestep:k,step:y,totalSteps:o.length,frames:t,channels:n},w);try{H(a,[v],`sft.guidance.${y}`),await a.queue.onSubmittedWorkDone()}finally{q(v)}E=w}let S=y+1===o.length?k:k-o[y+1],N=Ls(r,{latent:p,velocity:E,result:m},{frames:t,channels:n,timestep:k,delta:S,dcw:i});try{H(a,[N],`sft.step.${y}`),await a.queue.onSubmittedWorkDone()}finally{q(N)}if([p,m]=[m,p],d!==void 0&&g!==void 0&&y<f){let v=y+1===o.length?0:o[y+1],T=Rs(r,{tAfterStep:v,frames:t,channels:n,maskBuffer:d.maskBuffer,cleanSrcBuffer:d.cleanSrcBuffer,noiseBuffer:g,xtBuffer:p});try{H(a,[T],`sft.repaint.injection.${y}`),await a.queue.onSubmittedWorkDone()}finally{q(T)}}e.onStep?.(y+1,o.length,k)}if(d?.softMaskBuffer!==void 0){let y=Bs(r,{frames:t,channels:n,softMaskBuffer:d.softMaskBuffer,cleanSrcBuffer:d.cleanSrcBuffer,xGenBuffer:p});try{H(a,[y],"sft.repaint.blend"),await a.queue.onSubmittedWorkDone()}finally{q(y)}}}finally{g?.destroy()}m.destroy(),c.destroy(),h?.destroy(),w?.destroy();let _=!1,b=[];return{latent:p,frames:t,channels:n,toChannelMajor:async y=>{if(_)throw new x("INTERNAL_INVARIANT","Sampler result is disposed");let k=P(a,t*n,"sft.vaeLatent"),E=Cs(y,p,k,t,n);try{return H(a,[E],"sft.transpose"),await a.queue.onSubmittedWorkDone(),b.push(k),k}catch(S){throw k.destroy(),S}finally{q(E)}},dispose:()=>{if(!_){p.destroy();for(let y of b)y.destroy();_=!0}}}}catch(_){throw p.destroy(),m.destroy(),c.destroy(),h?.destroy(),w?.destroy(),_}}var ke=class{config;seq;normed;q;k;v;qNormed;kNormed;qRoped;kRoped;context;attnOut;mlpNormed;gate;up;fused;mlpOut;output;disposed=!1;constructor(e,t,n){this.config=t,this.seq=n;let{hiddenSize:o,intermediateSize:s,heads:a,kvHeads:i,headDim:u}=t;if(!Number.isSafeInteger(n)||n<1||!Number.isSafeInteger(o)||o<1||!Number.isSafeInteger(a)||a<1||!Number.isSafeInteger(i)||i<1||!Number.isSafeInteger(u)||u<1||a%i!==0)throw new x("INTERNAL_INVARIANT","Invalid Qwen text encoder shape");let d=(l,f)=>P(e,l,`qwen.${f}`);this.normed=d(n*o,"normed"),this.q=d(n*a*u,"q"),this.k=d(n*i*u,"k"),this.v=d(n*i*u,"v"),this.qNormed=d(n*a*u,"qNormed"),this.kNormed=d(n*i*u,"kNormed"),this.qRoped=d(n*a*u,"qRoped"),this.kRoped=d(n*i*u,"kRoped"),this.context=d(n*a*u,"context"),this.attnOut=d(n*o,"attnOut"),this.mlpNormed=d(n*o,"mlpNormed"),this.gate=d(n*s,"gate"),this.up=d(n*s,"up"),this.fused=d(n*s,"fused"),this.mlpOut=d(n*o,"mlpOut"),this.output=d(n*o,"output")}buffers(){return[this.normed,this.q,this.k,this.v,this.qNormed,this.kNormed,this.qRoped,this.kRoped,this.context,this.attnOut,this.mlpNormed,this.gate,this.up,this.fused,this.mlpOut,this.output]}dispose(){if(!this.disposed){for(let e of this.buffers())e.destroy();this.disposed=!0}}};function ra(r,e,t,n){return Bt(r,e,t,n,()=>({mask:{kind:"causal"},buffer:n.noBias}))}function Bt(r,e,t,n,o){let{config:s,seq:a}=e,{hiddenSize:i,intermediateSize:u,heads:d,kvHeads:l,headDim:f,rmsNormEps:p}=s,m=n.ropePeriod??a;if(t.layers.length===0)throw new x("INTERNAL_INVARIANT","Qwen text encoder has no layers");let c=[],h=n.noBias,w={rows:a,inFeatures:i,outFeatures:u};for(let[g,_]of t.layers.entries()){let b=o(g);c.push(K(r,{source:n.hidden,weight:_.inputNorm,result:e.normed},{rows:a,cols:i},p),D(r,{source:e.normed,weight:_.q,bias:h,result:e.q},{rows:a,inFeatures:i,outFeatures:d*f},!1),D(r,{source:e.normed,weight:_.k,bias:h,result:e.k},{rows:a,inFeatures:i,outFeatures:l*f},!1),D(r,{source:e.normed,weight:_.v,bias:h,result:e.v},{rows:a,inFeatures:i,outFeatures:l*f},!1),K(r,{source:e.q,weight:_.qNorm,result:e.qNormed},{rows:a*d,cols:f},p),K(r,{source:e.k,weight:_.kNorm,result:e.kNormed},{rows:a*l,cols:f},p),Ie(r,{source:e.qNormed,cos:n.cos,sin:n.sin,result:e.qRoped},{heads:d,seq:a,headDim:f},"seq-major",m),Ie(r,{source:e.kNormed,cos:n.cos,sin:n.sin,result:e.kRoped},{heads:l,seq:a,headDim:f},"seq-major",m),Ke(r,{query:e.qRoped,key:e.kRoped,value:e.v,mask:b.buffer,result:e.context},{heads:d,kvHeads:l,headDim:f,seq:a,keySeq:a},b.mask),D(r,{source:e.context,weight:_.o,bias:h,result:e.attnOut},{rows:a,inFeatures:d*f,outFeatures:i},!1),xe(r,{delta:e.attnOut,modulation:h,hidden:n.hidden},{rows:a,cols:i},void 0),K(r,{source:n.hidden,weight:_.postAttentionNorm,result:e.mlpNormed},{rows:a,cols:i},p),D(r,{source:e.mlpNormed,weight:_.mlpGate,bias:h,result:e.gate},w,!1),D(r,{source:e.mlpNormed,weight:_.mlpUp,bias:h,result:e.up},w,!1),ft(r,{gate:e.gate,up:e.up,result:e.fused},a*u),D(r,{source:e.fused,weight:_.mlpDown,bias:h,result:e.mlpOut},{rows:a,inFeatures:u,outFeatures:i},!1),xe(r,{delta:e.mlpOut,modulation:h,hidden:n.hidden},{rows:a,cols:i},void 0))}return c.push(K(r,{source:n.hidden,weight:t.norm,result:e.output},{rows:a,cols:i},p)),c}function na(r,e,t,n,o,s,a,i,u,d){let l=r.device,f=s*a,p=new ke(l,e,f);d.push(p);let m=me(e.headDim,Array.from({length:a},(g,_)=>_),e.ropeTheta),c=R(l,m.cos,"audio-tokens.cos"),h=R(l,m.sin,"audio-tokens.sin"),w=R(l,new Float32Array(1),"audio-tokens.noBias");return u.push(c,h,w),[...Bt(r,p,{layers:t,norm:n},{hidden:o,cos:c,sin:h,noBias:w,ropePeriod:a},()=>({mask:{kind:"block",size:a},buffer:w})),K(r,{source:o,weight:n,result:i},{rows:f,cols:e.hiddenSize},e.rmsNormEps)]}function oa(r,e){let t=!1;return()=>{if(!t){for(let n of r)n.destroy();for(let n of e)n.dispose();t=!0}}}function sa(r,e,t,n,o){let s=r.device,{hiddenSize:a,acousticDim:i,poolWindowSize:u}=e,d=o*u,l=u+1,f=e.levels.length,p=[],m=[],c=(T,I)=>{let L=P(s,T,`audio-tokenizer.${I}`);return p.push(L),L},h=c(d*a,"projected"),w=c(d*a,"embedded"),g=c(o*l*a,"sequence"),_=c(o*l*a,"normed"),b=c(o*a,"pooled"),y=c(o*f,"fsqIn"),k=c(o*f,"codes"),E=c(o,"indices"),S=c(o*a,"quantized"),N=R(s,Float32Array.from(e.levels),"fsq.levels");return p.push(N),{dispatches:[D(r,{source:n,weight:t.acousticProjWeight,bias:t.acousticProjBias,result:h},{rows:d,inFeatures:i,outFeatures:a},!0),D(r,{source:h,weight:t.embedWeight,bias:t.embedBias,result:w},{rows:d,inFeatures:a,outFeatures:a},!0),Ps(r,{source:w,token:t.specialToken,result:g},o,u,a),...na(r,e,t.layers,t.norm,g,o,l,_,p,m),Ds(r,{source:_,result:b},o,l,a),D(r,{source:b,weight:t.projectInWeight,bias:t.projectInBias,result:y},{rows:o,inFeatures:a,outFeatures:f},!0),Ms(r,{projected:y,levels:N,codes:k,indices:E},o,f),D(r,{source:k,weight:t.projectOutWeight,bias:t.projectOutBias,result:S},{rows:o,inFeatures:f,outFeatures:a},!0)],quantized:S,indices:E,dispose:oa(p,m)}}function no(r,e,t,n,o){let s=r.device,{hiddenSize:a,acousticDim:i,poolWindowSize:u}=e,d=o*u,l=[],f=[],p=(_,b)=>{let y=P(s,_,`audio-detokenizer.${b}`);return l.push(y),y},m=p(o*a,"embedded"),c=p(d*a,"sequence"),h=p(d*a,"normed"),w=p(d*i,"output");return{dispatches:[D(r,{source:n,weight:t.embedWeight,bias:t.embedBias,result:m},{rows:o,inFeatures:a,outFeatures:a},!0),Os(r,{source:m,tokens:t.specialTokens,result:c},o,u,a),...na(r,e,t.layers,t.norm,c,o,u,h,l,f),D(r,{source:h,weight:t.projOutWeight,bias:t.projOutBias,result:w},{rows:d,inFeatures:a,outFeatures:i},!0)],output:w,dispose:oa(l,f)}}async function aa(r,e,t={}){let n=await Gn(e,t),o=[...n.tokenizerWeights,...n.detokenizerWeights],s=Math.max(32*1024*1024,...o.map(i=>i.byteLength)),a=new le(r);try{let i=new Map;for(let c of o){let h=n.tensorPaths.get(c.name)??n.tensorPath;i.set(h,[...i.get(h)??[],c])}let u=0;for(let[c,h]of i)for(let w of te(h,{maxRunBytes:s})){t.signal?.throwIfAborted();let g=await e.readRange(c,w.start,w.endExclusive,t.signal);if(g.byteLength!==w.endExclusive-w.start)throw new x("INVALID_CHECKPOINT",`Audio tokenizer ${c} range ${w.start}..${w.endExclusive} returned ${g.byteLength} bytes`);for(let _ of w.tensors)a.upload(_.name,new Uint8Array(g,_.byteStart-w.start,_.byteLength),{precision:"f32",shape:_.shape,sourceDtype:_.dtype,...t.signal===void 0?{}:{signal:t.signal}}),u+=_.byteLength*(_.dtype==="BF16"?2:1),t.onProgress?.(u,n.weightBytesF32,_.name)}let d=c=>{let h=a.get(c);if(h===void 0)throw new x("INTERNAL_INVARIANT",`Audio tokenizer weight ${c} was not uploaded`);return h.buffer},l=c=>Array.from({length:n.config.numLayers},(h,w)=>{let g=`${c}layers.${w}.`;return{inputNorm:d(`${g}input_layernorm.weight`),q:d(`${g}self_attn.q_proj.weight`),k:d(`${g}self_attn.k_proj.weight`),v:d(`${g}self_attn.v_proj.weight`),o:d(`${g}self_attn.o_proj.weight`),qNorm:d(`${g}self_attn.q_norm.weight`),kNorm:d(`${g}self_attn.k_norm.weight`),postAttentionNorm:d(`${g}post_attention_layernorm.weight`),mlpGate:d(`${g}mlp.gate_proj.weight`),mlpUp:d(`${g}mlp.up_proj.weight`),mlpDown:d(`${g}mlp.down_proj.weight`)}}),f={acousticProjWeight:d("tokenizer.audio_acoustic_proj.weight"),acousticProjBias:d("tokenizer.audio_acoustic_proj.bias"),embedWeight:d("tokenizer.attention_pooler.embed_tokens.weight"),embedBias:d("tokenizer.attention_pooler.embed_tokens.bias"),specialToken:d("tokenizer.attention_pooler.special_token"),layers:l("tokenizer.attention_pooler."),norm:d("tokenizer.attention_pooler.norm.weight"),projectInWeight:d("tokenizer.quantizer.project_in.weight"),projectInBias:d("tokenizer.quantizer.project_in.bias"),projectOutWeight:d("tokenizer.quantizer.project_out.weight"),projectOutBias:d("tokenizer.quantizer.project_out.bias")},p={embedWeight:d("detokenizer.embed_tokens.weight"),embedBias:d("detokenizer.embed_tokens.bias"),specialTokens:d("detokenizer.special_tokens"),layers:l("detokenizer."),norm:d("detokenizer.norm.weight"),projOutWeight:d("detokenizer.proj_out.weight"),projOutBias:d("detokenizer.proj_out.bias")},m=!1;return{descriptor:n,tokenizer:f,detokenizer:p,dispose:()=>{m||(a.dispose(),m=!0)}}}catch(i){throw a.dispose(),i}}async function ia(r,e,t){let n=await he(r,e,t*4);return new Float32Array(n.buffer.slice(n.byteOffset,n.byteOffset+n.byteLength))}async function da(r,e,t,n,o,s,a){let i=r.device,u=await aa(i,e,a);try{let{config:d}=u.descriptor,{padded:l,tokens:f}=Xt(t,n,d.acousticDim,d.poolWindowSize,o),p=R(i,l,"audio-tokenizer.latents"),m=sa(r,d,u.tokenizer,p,f),c=s?no(r,d,u.detokenizer,m.quantized,f):void 0,h=[...m.dispatches,...c?.dispatches??[]];try{a.signal?.throwIfAborted(),H(i,h,"audio-tokenizer");let w=await he(i,m.indices,f*4),g=new Int32Array(w.buffer.slice(w.byteOffset,w.byteOffset+f*4)),_=c===void 0?void 0:await ia(i,c.output,n*d.acousticDim);return{indices:g,hints:_}}finally{for(let w of h)q(w);m.dispose(),c?.dispose(),p.destroy()}}finally{u.dispose()}}async function ua(r,e,t,n,o,s={}){let{hints:a}=await da(r,e,t,n,o,!0,s);if(a===void 0)throw new x("INTERNAL_INVARIANT","The detokenizer produced no hints");return a}async function ca(r,e,t,n,o,s={}){return(await da(r,e,t,n,o,!1,s)).indices}async function la(r,e,t,n={}){let o=r.device,s=t.length;if(s===0)throw new x("INTERNAL_INVARIANT","No audio codes to decode");let a=await aa(o,e,n);try{let{config:i}=a.descriptor,u=Kt(i.levels);for(let c=0;c<s;c+=1){let h=t[c];if(!Number.isInteger(h)||h<0||h>=u)throw new x("INTERNAL_INVARIANT",`Audio code ${h} at ${c} is outside the ${u}-entry codebook`)}let d=R(o,Ht(t,i.levels),"audio-codes.levels"),l=P(o,s*i.hiddenSize,"audio-codes.quantized"),f=D(r,{source:d,weight:a.tokenizer.projectOutWeight,bias:a.tokenizer.projectOutBias,result:l},{rows:s,inFeatures:i.levels.length,outFeatures:i.hiddenSize},!0),p=no(r,i,a.detokenizer,l,s),m=[f,...p.dispatches];try{return n.signal?.throwIfAborted(),H(o,m,"audio-codes.decode"),await ia(o,p.output,s*i.poolWindowSize*i.acousticDim)}finally{for(let c of m)q(c);p.dispose(),l.destroy(),d.destroy()}}finally{a.dispose()}}var Ft=class{scale;minTimestep;maxTimestep;momentum;normThreshold;eta;running;shape;disposed=!1;constructor(e={}){if(this.scale=e.scale??7,this.minTimestep=e.minTimestep??0,this.maxTimestep=e.maxTimestep??1,this.momentum=e.momentum??-.75,this.normThreshold=e.normThreshold??2.5,this.eta=e.eta??0,![this.scale,this.minTimestep,this.maxTimestep,this.momentum,this.normThreshold,this.eta].every(Number.isFinite)||this.scale<0||this.minTimestep>this.maxTimestep)throw new x("INTERNAL_INVARIANT","Invalid APG guidance settings")}shouldEvaluateUncond(e){if(this.disposed)throw new x("INTERNAL_INVARIANT","APG guidance is disposed");return this.scale>1&&e>=this.minTimestep&&e<=this.maxTimestep}combine(e,t,n){if(this.disposed)throw new x("INTERNAL_INVARIANT","APG guidance is disposed");if(!Number.isSafeInteger(t.frames)||t.frames<=0||!Number.isSafeInteger(t.channels)||t.channels<=0)throw new x("INTERNAL_INVARIANT","APG shape must be positive integers");if(this.shape!==void 0&&(this.shape.frames!==t.frames||this.shape.channels!==t.channels))throw new x("INTERNAL_INVARIANT","APG shape changed during sampling");return this.running===void 0?(this.running=R(e.device,new Float32Array(t.frames*t.channels),"apg.momentum"),this.shape={frames:t.frames,channels:t.channels}):t.step===0&&e.device.queue.writeBuffer(this.running,0,new Float32Array(t.frames*t.channels)),$s(e,{cond:t.condVelocity,uncond:t.uncondVelocity,running:this.running,result:n},{frames:t.frames,channels:t.channels,scale:this.scale,momentum:this.momentum,normThreshold:this.normThreshold,eta:this.eta})}dispose(){this.disposed||(this.running?.destroy(),this.running=void 0,this.shape=void 0,this.disposed=!0)}};async function fa(r,e,t={}){let n=await It(e,t),o=Math.min(r.limits.maxStorageBufferBindingSize,r.limits.maxBufferSize);for(let i of n.weights){let u=i.byteLength*(i.dtype==="BF16"?2:1);if(u>o)throw new x("DEVICE_LIMIT_EXCEEDED",`${i.name} needs ${u} f32 bytes; this device allows ${o} per storage binding`)}let s=t.maxFetchBytes??Math.max(32*1024*1024,...n.weights.map(i=>i.byteLength));if(!Number.isSafeInteger(s)||s<1)throw new x("INTERNAL_INVARIANT","maxFetchBytes must be a positive integer");if(t.maxGpuBytes!==void 0&&(!Number.isSafeInteger(t.maxGpuBytes)||t.maxGpuBytes<0))throw new x("INTERNAL_INVARIANT","maxGpuBytes must be a non-negative integer");if(n.weights.some(i=>i.byteLength>s))throw new x("DEVICE_LIMIT_EXCEEDED",`An ACE condition tensor is larger than the ${s}-byte fetch limit`);if(t.maxGpuBytes!==void 0&&n.weightBytesF32>t.maxGpuBytes)throw new x("DEVICE_LIMIT_EXCEEDED",`ACE condition weights need ${n.weightBytesF32} f32 bytes, above the ${t.maxGpuBytes}-byte budget`);let a=new le(r);try{let i=0,u=new Map;for(let c of n.weights){let h=n.tensorPaths.get(c.name)??n.tensorPath,w=u.get(h)??[];w.push(c),u.set(h,w)}for(let[c,h]of u)for(let w of te(h,{maxRunBytes:s})){t.signal?.throwIfAborted();let g=await e.readRange(c,w.start,w.endExclusive,t.signal);if(g.byteLength!==w.endExclusive-w.start)throw new x("INVALID_CHECKPOINT",`ACE condition ${c} range ${w.start}..${w.endExclusive} returned ${g.byteLength} bytes`);for(let _ of w.tensors)t.signal?.throwIfAborted(),a.upload(_.name,new Uint8Array(g,_.byteStart-w.start,_.byteLength),{precision:"f32",shape:_.shape,sourceDtype:_.dtype,...t.signal===void 0?{}:{signal:t.signal}}),i+=_.byteLength*(_.dtype==="BF16"?2:1),t.onProgress?.(i,n.weightBytesF32,_.name)}let d=c=>{let h=a.get(c);if(h===void 0)throw new x("INTERNAL_INVARIANT",`ACE condition weight ${c} was not uploaded`);return h.buffer},l="encoder.lyric_encoder.",f=[];for(let c=0;c<n.config.numLyricEncoderHiddenLayers;c+=1){let h=`${l}layers.${c}.`;f.push({inputNorm:d(`${h}input_layernorm.weight`),q:d(`${h}self_attn.q_proj.weight`),k:d(`${h}self_attn.k_proj.weight`),v:d(`${h}self_attn.v_proj.weight`),o:d(`${h}self_attn.o_proj.weight`),qNorm:d(`${h}self_attn.q_norm.weight`),kNorm:d(`${h}self_attn.k_norm.weight`),postAttentionNorm:d(`${h}post_attention_layernorm.weight`),mlpGate:d(`${h}mlp.gate_proj.weight`),mlpUp:d(`${h}mlp.up_proj.weight`),mlpDown:d(`${h}mlp.down_proj.weight`)})}let p={lyric:{embedWeight:d(`${l}embed_tokens.weight`),embedBias:d(`${l}embed_tokens.bias`),norm:d(`${l}norm.weight`),layers:f},textProjector:d("encoder.text_projector.weight")},m=!1;return{descriptor:n,weights:p,dispose:()=>{m||(a.dispose(),m=!0)}}}catch(i){throw a.dispose(),i}}var vr=class{config;seq;projected;transformer;disposed=!1;constructor(e,t,n){this.config=t,this.seq=n,this.transformer=new ke(e,t,n),this.projected=P(e,n*t.hiddenSize,"lyric.projected")}dispose(){this.disposed||(this.projected.destroy(),this.transformer.dispose(),this.disposed=!0)}};function pa(r,e,t,n){let{config:o,seq:s}=e;if(t.layers.length!==o.layerTypes.length)throw new x("INTERNAL_INVARIANT",`Lyric layer count ${t.layers.length} differs from layer types ${o.layerTypes.length}`);return[D(r,{source:n.inputEmbeds,weight:t.embedWeight,bias:t.embedBias,result:e.projected},{rows:s,inFeatures:o.textHiddenDim,outFeatures:o.hiddenSize},!0),...Bt(r,e.transformer,t,{hidden:e.projected,cos:n.cos,sin:n.sin,noBias:n.noBias},i=>({mask:{kind:"explicit"},buffer:o.layerTypes[i]==="sliding_attention"?n.slidingMask:n.fullMask}))]}var Nr=class{config;lyricSeq;textSeq;lyric;projectedText;packed;disposed=!1;intermediatesDisposed=!1;constructor(e,t,n,o){if(this.config=t,this.lyricSeq=n,this.textSeq=o,!Number.isSafeInteger(o)||o<1)throw new x("INTERNAL_INVARIANT","Invalid text sequence length");this.lyric=new vr(e,t,n),this.projectedText=P(e,o*t.hiddenSize,"condition.projectedText"),this.packed=P(e,(n+o)*t.hiddenSize,"condition.packed")}disposeIntermediates(){this.intermediatesDisposed||(this.lyric.dispose(),this.projectedText.destroy(),this.intermediatesDisposed=!0)}dispose(){this.disposed||(this.disposeIntermediates(),this.packed.destroy(),this.disposed=!0)}};function ma(r,e,t,n,o,s){let{config:a,lyricSeq:i,textSeq:u}=e;if(o.length!==i||s.length!==u)throw new x("INTERNAL_INVARIANT","Condition masks do not match sequence lengths");let d=pa(r,e.lyric,t.lyric,n.lyric),l=D(r,{source:n.textHidden,weight:t.textProjector,bias:n.lyric.noBias,result:e.projectedText},{rows:u,inFeatures:a.textHiddenDim,outFeatures:a.hiddenSize},!1),f=bs(r,{first:e.lyric.transformer.output,second:e.projectedText,result:e.packed},o,s,a.hiddenSize);return{dispatches:[...d,l,f.dispatch],mask:f.mask}}async function ha(r,e,t={}){let n=await Nt(e,t),o=r.limits.maxStorageBufferBindingSize;for(let i of n.weights){let u=i.byteLength*(i.dtype==="BF16"?2:1);if(u>o||u>r.limits.maxBufferSize)throw new x("DEVICE_LIMIT_EXCEEDED",`${i.name} needs ${u} f32 bytes; this device allows ${Math.min(o,r.limits.maxBufferSize)} per storage binding`)}let s=t.maxFetchBytes??16*1024*1024;if(!Number.isSafeInteger(s)||s<1)throw new x("INTERNAL_INVARIANT","maxFetchBytes must be a positive integer");if(t.maxGpuBytes!==void 0&&(!Number.isSafeInteger(t.maxGpuBytes)||t.maxGpuBytes<0))throw new x("INTERNAL_INVARIANT","maxGpuBytes must be a non-negative integer");if(n.weights.some(i=>i.byteLength>s))throw new x("DEVICE_LIMIT_EXCEEDED",`A Qwen tensor is larger than the ${s}-byte fetch limit`);if(t.maxGpuBytes!==void 0&&n.weightBytesF32>t.maxGpuBytes)throw new x("DEVICE_LIMIT_EXCEEDED",`Qwen layer weights need ${n.weightBytesF32} f32 bytes, above the ${t.maxGpuBytes}-byte budget`);let a=new le(r);try{let i=0,u=te(n.weights,{maxRunBytes:s});for(let m of u){t.signal?.throwIfAborted();let c=await e.readRange(n.tensorPath,m.start,m.endExclusive,t.signal);if(c.byteLength!==m.endExclusive-m.start)throw new x("INVALID_CHECKPOINT",`Qwen range ${m.start}..${m.endExclusive} returned ${c.byteLength} bytes`);for(let h of m.tensors){t.signal?.throwIfAborted();let w=new Uint8Array(c,h.byteStart-m.start,h.byteLength);a.upload(h.name,w,{precision:"f32",shape:h.shape,sourceDtype:h.dtype,...t.signal===void 0?{}:{signal:t.signal}}),i+=h.byteLength*(h.dtype==="BF16"?2:1),t.onProgress?.(i,n.weightBytesF32,h.name)}}let d=m=>{let c=a.get(m);if(c===void 0)throw new x("INTERNAL_INVARIANT",`Qwen weight ${m} was not uploaded`);return c.buffer},l=[];for(let m=0;m<n.config.numHiddenLayers;m+=1){let c=`layers.${m}.`;l.push({inputNorm:d(`${c}input_layernorm.weight`),q:d(`${c}self_attn.q_proj.weight`),k:d(`${c}self_attn.k_proj.weight`),v:d(`${c}self_attn.v_proj.weight`),o:d(`${c}self_attn.o_proj.weight`),qNorm:d(`${c}self_attn.q_norm.weight`),kNorm:d(`${c}self_attn.k_norm.weight`),postAttentionNorm:d(`${c}post_attention_layernorm.weight`),mlpGate:d(`${c}mlp.gate_proj.weight`),mlpUp:d(`${c}mlp.up_proj.weight`),mlpDown:d(`${c}mlp.down_proj.weight`)})}let f={layers:l,norm:d("norm.weight")},p=!1;return{descriptor:n,weights:f,readEmbeddings:async(m,c={})=>{if(p)throw new x("INTERNAL_INVARIANT","Qwen model is disposed");return await Un(e,n.tensorPath,n.embedding,m,c)},dispose:()=>{p||(a.dispose(),p=!0)}}}catch(i){throw a.dispose(),i}}async function ga(r,e,t,n={}){let[o,s,a]=await Promise.all([Nt(e,n),It(t,n),Pe.fromSource(e,n.signal)]);if(o.config.hiddenSize!==s.lyricConfig.textHiddenDim)throw new x("INVALID_CHECKPOINT",`Qwen hidden size ${o.config.hiddenSize} differs from ACE text dimension ${s.lyricConfig.textHiddenDim}`);if(n.maxGpuBytes!==void 0&&(!Number.isSafeInteger(n.maxGpuBytes)||n.maxGpuBytes<0))throw new x("INTERNAL_INVARIANT","maxGpuBytes must be a non-negative integer");let i=o.weightBytesF32+s.weightBytesF32;if(n.maxGpuBytes!==void 0&&i>n.maxGpuBytes)throw new x("DEVICE_LIMIT_EXCEEDED",`Text condition weights need ${i} f32 bytes, above the ${n.maxGpuBytes}-byte budget`);let u=await ha(r,e,{...n.signal===void 0?{}:{signal:n.signal},onProgress:(m,c,h)=>n.onProgress?.("qwen",m,c,h)}),d;try{d=await fa(r,t,{...n.signal===void 0?{}:{signal:n.signal},onProgress:(m,c,h)=>n.onProgress?.("ace",m,c,h)})}catch(m){throw u.dispose(),m}let l=new fe(r),f=!1,p=0;return{encode:async m=>{if(f)throw new x("INTERNAL_INVARIANT","Text condition pipeline is disposed");p+=1;let c,h,w=[],g=[],_=!1;try{m.signal?.throwIfAborted();let b=Jt(a,m),y=m.signal===void 0?{}:{signal:m.signal},[k,E]=await Promise.all([u.readEmbeddings(b.promptIds,y),u.readEmbeddings(b.lyricIds,y)]);m.signal?.throwIfAborted();let S=b.promptIds.length,N=b.lyricIds.length,v=d.descriptor.lyricConfig,T=me(u.descriptor.config.headDim,Array.from({length:S},(M,V)=>V),u.descriptor.config.ropeTheta),I=me(v.headDim,Array.from({length:N},(M,V)=>V),v.ropeTheta),L=(M,V)=>{let X=R(r,M,V);return g.push(X),X},F=L(new Float32Array(1),"condition.noBias");c=new ke(r,u.descriptor.config,S),h=new Nr(r,v,N,S);let j={hidden:L(k,"condition.promptRows"),cos:L(T.cos,"condition.promptCos"),sin:L(T.sin,"condition.promptSin"),noBias:F},W={inputEmbeds:L(E,"condition.lyricRows"),cos:L(I.cos,"condition.lyricCos"),sin:L(I.sin,"condition.lyricSin"),fullMask:L(_t({seqLen:N}),"condition.lyricFullMask"),slidingMask:L(_t({seqLen:N,isSlidingWindow:!0,slidingWindow:v.slidingWindow}),"condition.lyricSlidingMask"),noBias:F};w=ra(l,c,u.weights,j);let O=ma(l,h,d.weights,{lyric:W,textHidden:c.output},new Uint8Array(N).fill(1),new Uint8Array(S).fill(1));w=[...w,...O.dispatches],m.signal?.throwIfAborted(),H(r,w,"ace.text-condition"),await r.queue.onSubmittedWorkDone(),m.signal?.throwIfAborted(),h.disposeIntermediates(),_=!0;let $=h;return{hidden:$.packed,mask:O.mask,hiddenSize:v.hiddenSize,promptTokens:S,lyricTokens:N,dispose:()=>{$.dispose()}}}finally{for(let b of w)q(b);for(let b of g)b.destroy();c?.dispose(),_||h?.dispose(),p-=1}},dispose:()=>{if(!f){if(p>0)throw new x("INTERNAL_INVARIANT","Cannot dispose a running text condition pipeline");u.dispose(),d.dispose(),l.clear(),f=!0}}}}var wa=[1,3,9];function Ed(r,e,t,n,o){let s=r.device,a=vt(o),i=[],u=[],d=(w,g,_)=>{let b=P(s,w*g,`vae.${_}`);return u.push(b),b},l=a[0],f=d(l,t,"conv1"),p=l,m=t;i.push(De(r,{source:e,weight:n.conv1.weight,bias:n.conv1.bias,result:f},{inChannels:o.inputChannels,outChannels:l,inFrames:t,outFrames:t,kernelSize:7,padding:3,useBias:n.conv1.useBias}));for(let w=0;w<o.upsamplingRatios.length;w+=1){let g=n.blocks[w];if(g===void 0)throw new Error(`Missing decoder block ${w}`);let _=o.upsamplingRatios[w],b=a[w],y=a[w+1],k=d(b,m,`s${w}.snake`);i.push(Ae(r,{source:f,alpha:g.snake1.alpha,beta:g.snake1.beta,result:k},b,m));let E={inChannels:b,outChannels:y,frames:m,kernelSize:2*_,stride:_,padding:Math.ceil(_/2)},S=Mn(E),N=d(y,S,`s${w}.convT`);i.push(Is(r,{source:k,weight:g.convT1.weight,...g.convT1.weight2===void 0?{}:{weight2:g.convT1.weight2},bias:g.convT1.bias,result:N},{inChannels:b,outChannels:y,inFrames:m,outFrames:S,kernelSize:2*_,stride:_,padding:Math.ceil(_/2),useBias:g.convT1.useBias,...g.convT1.splitChannel===void 0?{}:{splitChannel:g.convT1.splitChannel}})),f=N,p=y,m=S;for(let v=0;v<wa.length;v+=1){let T=g.residual[v];if(T===void 0)throw new Error(`Missing residual unit ${v}`);let I=wa[v],L=Math.floor(6*I/2),F=`s${w}.r${v}`,j=d(y,m,`${F}.snake1`);i.push(Ae(r,{source:f,alpha:T.snake1.alpha,beta:T.snake1.beta,result:j},y,m));let O=at({inChannels:y,outChannels:y,frames:m,kernelSize:7,dilation:I,padding:L}),$=d(y,O,`${F}.conv1`);i.push(De(r,{source:j,weight:T.conv1.weight,bias:T.conv1.bias,result:$},{inChannels:y,outChannels:y,inFrames:m,outFrames:O,kernelSize:7,dilation:I,padding:L,useBias:T.conv1.useBias}));let M=d(y,O,`${F}.snake2`);i.push(Ae(r,{source:$,alpha:T.snake2.alpha,beta:T.snake2.beta,result:M},y,O));let V=d(y,O,`${F}.conv2`);i.push(De(r,{source:M,weight:T.conv2.weight,bias:T.conv2.bias,result:V},{inChannels:y,outChannels:y,inFrames:O,outFrames:O,kernelSize:1,useBias:T.conv2.useBias}));let X=d(y,O,`${F}.add`);i.push(yr(r,{skip:f,delta:V,result:X},y,m,O)),f=X,m=O}}let c=d(p,m,"final.snake");i.push(Ae(r,{source:f,alpha:n.snake1.alpha,beta:n.snake1.beta,result:c},p,m));let h=d(o.audioChannels,m,"audio");return i.push(De(r,{source:c,weight:n.conv2.weight,bias:n.conv2.bias,result:h},{inChannels:p,outChannels:o.audioChannels,inFrames:m,outFrames:m,kernelSize:7,padding:3,useBias:n.conv2.useBias})),{dispatches:i,owned:u,output:h,samples:m}}async function _a(r,e,t,n,o,s={}){let a=r.device,i=o.inputChannels,u=o.audioChannels,d=Dn(t,{...s.chunkFrames===void 0?{}:{chunkFrames:s.chunkFrames},...s.overlapFrames===void 0?{}:{overlapFrames:s.overlapFrames}}),l,f=0;for(let p of d){s.signal?.throwIfAborted();let m=p.windowEnd-p.windowStart,c=e,h;if(m!==t){h=a.createBuffer({label:"vae.window",size:i*m*4,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST});let g=a.createCommandEncoder({label:"vae.window"});for(let _=0;_<i;_+=1)g.copyBufferToBuffer(e,(_*t+p.windowStart)*4,h,_*m*4,m*4);a.queue.submit([g.finish()]),c=h}let w=Ed(r,c,m,n,o);try{H(a,w.dispatches,"vae.decode");let g=await he(a,w.output,w.samples*u*4),_=new Float32Array(g.buffer,g.byteOffset,g.byteLength/4),b=w.samples/m;l===void 0&&(f=Math.round(t*b),l=new Float32Array(u*f));let y=Math.round((p.coreStart-p.windowStart)*b),k=Math.round((p.coreEnd-p.coreStart)*b),E=Math.round(p.coreStart*b);for(let S=0;S<u;S+=1){let N=S*w.samples+y;l.set(_.subarray(N,N+k),S*f+E)}}finally{for(let g of w.dispatches)q(g);for(let g of w.owned)g.destroy();h?.destroy()}}if(l===void 0)throw new RangeError("VAE decode planned no windows");return{pcm:l,samples:f}}function ba(r,e){if(r.dtype==="BF16")return ie(new Uint16Array(e));if(r.dtype==="F32")return new Float32Array(e);throw new x("INVALID_CHECKPOINT",`${r.name} has unsupported dtype ${r.dtype}`)}function ya(r,e,t,n,o,s,a){let i=o.shape[0],u=o.shape.reduce((g,_)=>g*_,1),d=u/i;if(t.length!==i||!Number.isSafeInteger(d)||n.byteLength!==o.byteLength)throw new x("INVALID_CHECKPOINT",`${e} weight normalization dimensions disagree`);let l=o.dtype==="BF16"?new Uint16Array(n):new Float32Array(n),f=new Float32Array(d),p=Math.min(r.limits.maxStorageBufferBindingSize,r.limits.maxBufferSize,a??Number.POSITIVE_INFINITY),m=u*4<=p?i:Math.ceil(i/2);if(m*d*4>p||(i-m)*d*4>p)throw new x("DEVICE_LIMIT_EXCEEDED",`${e} cannot fit in two GPU bindings`);let c=(g,_)=>r.createBuffer({label:g,size:_*d*4,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST|GPUBufferUsage.COPY_SRC}),h=c(e,m),w;try{m<i&&(w=c(`${e}.part2`,i-m));for(let g=0;g<i;g+=1){s?.throwIfAborted();let _=g*d;o.dtype==="BF16"?ie(l.subarray(_,_+d),f):f.set(l.subarray(_,_+d));let b=0;for(let S=0;S<d;S+=1){let N=f[S];b+=N*N}let y=Math.sqrt(b),k=y===0?0:t[g]/y;for(let S=0;S<d;S+=1)f[S]=f[S]*k;let E=g<m?h:w;if(E===void 0)throw new x("INTERNAL_INVARIANT","Missing VAE weight slab");r.queue.writeBuffer(E,(g<m?g:g-m)*d*4,f)}return{weight:h,...w===void 0?{}:{weight2:w},splitChannel:m}}catch(g){throw h.destroy(),w?.destroy(),g}}async function xa(r,e,t={}){let n=await Vn(e,t),o=t.maxFetchBytes??128*1024*1024;if(!Number.isSafeInteger(o)||o<1)throw new x("INTERNAL_INVARIANT","maxFetchBytes must be a positive integer");if(t.maxGpuBytes!==void 0&&(!Number.isSafeInteger(t.maxGpuBytes)||t.maxGpuBytes<0))throw new x("INTERNAL_INVARIANT","maxGpuBytes must be a non-negative integer");let s=new Map(n.weights.map(g=>[g.name,g])),a=n.weights.filter(g=>!g.name.endsWith(".weight_g")).reduce((g,_)=>g+_.shape.reduce((b,y)=>b*y,1)*4,4),i=Math.min(r.limits.maxStorageBufferBindingSize,r.limits.maxBufferSize);for(let g of n.weights){if(g.byteLength>o)throw new x("DEVICE_LIMIT_EXCEEDED",`${g.name} exceeds the ${o}-byte fetch limit`);let _=g.shape.reduce((y,k)=>y*k,1)*4,b=g.name.includes(".conv_t1.weight_v")?2:1;if(!g.name.endsWith(".weight_g")&&_>i*b)throw new x("DEVICE_LIMIT_EXCEEDED",`${g.name} exceeds the ${i}-byte GPU binding limit`)}if(t.maxGpuBytes!==void 0&&a>t.maxGpuBytes)throw new x("DEVICE_LIMIT_EXCEEDED",`VAE decoder needs ${a} f32 GPU bytes, above the ${t.maxGpuBytes}-byte budget`);let u=[],d=n.weights.reduce((g,_)=>g+_.byteLength,0),l=0,f=g=>{let _=s.get(`decoder.${g}`);if(_===void 0)throw new x("INTERNAL_INVARIANT",`Missing validated VAE tensor decoder.${g}`);return _},p=async g=>{t.signal?.throwIfAborted();let _=await Je(e,n.tensorPath,g,t.signal);if(_.byteLength!==g.byteLength)throw new x("INVALID_CHECKPOINT",`${g.name} returned ${_.byteLength} bytes, expected ${g.byteLength}`);return l+=_.byteLength,t.onProgress?.(l,d,g.name),_},m=async g=>{let _=f(g),b=await p(_),y=br(r,new Uint8Array(b),{name:_.name,precision:"f32",shape:_.shape,sourceDtype:_.dtype,...t.signal===void 0?{}:{signal:t.signal}});return u.push(y.buffer),y.buffer},c=async(g,_=!0)=>{let b=f(`${g}.weight_g`),y=f(`${g}.weight_v`),k=ba(b,await p(b)),E=await p(y),S=ya(r,y.name,k,E,y,t.signal);return u.push(S.weight),S.weight2!==void 0&&u.push(S.weight2),{weight:S.weight,...S.weight2===void 0?{}:{weight2:S.weight2,splitChannel:S.splitChannel},bias:_?await m(`${g}.bias`):w,useBias:_}},h=async g=>({alpha:await m(`${g}.alpha`),beta:await m(`${g}.beta`)}),w=R(r,new Float32Array(1),"vae.noBias");u.push(w);try{let g=[],_=await c("conv1");for(let k=0;k<n.config.upsamplingRatios.length;k+=1){let E=`block.${k}`,S=await h(`${E}.snake1`),N=await c(`${E}.conv_t1`),v=[];for(let T=1;T<=3;T+=1){let I=`${E}.res_unit${T}`;v.push({snake1:await h(`${I}.snake1`),conv1:await c(`${I}.conv1`),snake2:await h(`${I}.snake2`),conv2:await c(`${I}.conv2`)})}g.push({snake1:S,convT1:N,residual:v})}let b={conv1:_,blocks:g,snake1:await h("snake1"),conv2:await c("conv2",!1)},y=!1;return{descriptor:n,weights:b,gpuBytes:a,dispose:()=>{if(!y){for(let k of u)k.destroy();y=!0}}}}catch(g){for(let _ of u)_.destroy();throw g}}async function Aa(r,e,t={}){let n=await jn(e,t),o=t.maxFetchBytes??128*1024*1024;if(!Number.isSafeInteger(o)||o<1)throw new x("INTERNAL_INVARIANT","maxFetchBytes must be a positive integer");if(t.maxGpuBytes!==void 0&&(!Number.isSafeInteger(t.maxGpuBytes)||t.maxGpuBytes<0))throw new x("INTERNAL_INVARIANT","maxGpuBytes must be a non-negative integer");let s=new Map(n.weights.map(g=>[g.name,g])),a=n.weights.filter(g=>!g.name.endsWith(".weight_g")).reduce((g,_)=>g+_.shape.reduce((b,y)=>b*y,1)*4,4),i=Math.min(r.limits.maxStorageBufferBindingSize,r.limits.maxBufferSize);for(let g of n.weights){if(g.byteLength>o)throw new x("DEVICE_LIMIT_EXCEEDED",`${g.name} exceeds the ${o}-byte fetch limit`);let _=g.shape.reduce((y,k)=>y*k,1)*4,b=g.name.endsWith(".weight_v")?2:1;if(!g.name.endsWith(".weight_g")&&_>i*b)throw new x("DEVICE_LIMIT_EXCEEDED",`${g.name} exceeds the ${i}-byte GPU binding limit`)}if(t.maxGpuBytes!==void 0&&a>t.maxGpuBytes)throw new x("DEVICE_LIMIT_EXCEEDED",`VAE encoder needs ${a} f32 GPU bytes, above the ${t.maxGpuBytes}-byte budget`);let u=[],d=n.weights.reduce((g,_)=>g+_.byteLength,0),l=0,f=g=>{let _=s.get(`encoder.${g}`);if(_===void 0)throw new x("INTERNAL_INVARIANT",`Missing validated VAE tensor encoder.${g}`);return _},p=async g=>{t.signal?.throwIfAborted();let _=await Je(e,n.tensorPath,g,t.signal);if(_.byteLength!==g.byteLength)throw new x("INVALID_CHECKPOINT",`${g.name} returned ${_.byteLength} bytes, expected ${g.byteLength}`);return l+=_.byteLength,t.onProgress?.(l,d,g.name),_},m=async g=>{let _=f(g),b=await p(_),y=br(r,new Uint8Array(b),{name:_.name,precision:"f32",shape:_.shape,sourceDtype:_.dtype,...t.signal===void 0?{}:{signal:t.signal}});return u.push(y.buffer),y.buffer},c=async(g,_=!0)=>{let b=f(`${g}.weight_g`),y=f(`${g}.weight_v`),k=ba(b,await p(b)),E=await p(y),S=ya(r,y.name,k,E,y,t.signal);return u.push(S.weight),S.weight2!==void 0&&u.push(S.weight2),{weight:S.weight,...S.weight2===void 0?{}:{weight2:S.weight2,splitChannel:S.splitChannel},bias:_?await m(`${g}.bias`):w,useBias:_}},h=async g=>({alpha:await m(`${g}.alpha`),beta:await m(`${g}.beta`)}),w=R(r,new Float32Array(1),"vae.noBias");u.push(w);try{let g=[],_=await c("conv1");for(let k=0;k<n.config.downsamplingRatios.length;k+=1){let E=`block.${k}`,S=[];for(let T=1;T<=3;T+=1){let I=`${E}.res_unit${T}`;S.push({snake1:await h(`${I}.snake1`),conv1:await c(`${I}.conv1`),snake2:await h(`${I}.snake2`),conv2:await c(`${I}.conv2`)})}let N=await h(`${E}.snake1`),v=await c(`${E}.conv1`);g.push({residual:S,snake1:N,conv1:v})}let b={conv1:_,blocks:g,snake1:await h("snake1"),conv2:await c("conv2")},y=!1;return{descriptor:n,weights:b,gpuBytes:a,dispose:()=>{if(!y){for(let k of u)k.destroy();y=!0}}}}catch(g){for(let _ of u)_.destroy();throw g}}async function Ir(r,e,t){if(!Number.isSafeInteger(t.frames)||t.frames<=0)throw new x("INTERNAL_INVARIANT","frames must be a positive integer");if(!Number.isSafeInteger(t.seed))throw new x("INTERNAL_INVARIANT","seed must be an integer");let n=t.schedule??kn(),o=t.repaint!==void 0||t.taskContext?.sourceLatents!==void 0,s=o?Math.max(0,Math.min(1,t.audioCoverStrength??1)):1,a=o?t.coverNoiseStrength??0:0,i=t.guidance===void 0&&t.guidanceScale!==void 0&&t.guidanceScale>1?new Ft({scale:t.guidanceScale}):void 0,u=t.guidance??i,d=t.onProgress,l=new fe(r);d?.("conditioning",0,1);let f=await ga(r,e.qwen,e.ace,{...t.signal===void 0?{}:{signal:t.signal}}),p,m;try{p=await f.encode(t),s<1&&(m=await f.encode({caption:t.caption,lyrics:t.lyrics,metas:t.metas,language:t.language,...t.signal===void 0?{}:{signal:t.signal}}))}finally{f.dispose()}let c=[],h=(_,b)=>{let y=R(r,_,b);return c.push(y),y},w,g;try{d?.("conditioning",1,1);let _=await Zs(r,e.ace,{...t.signal===void 0?{}:{signal:t.signal}}),b=_.descriptor.ditConfig;if(p.hiddenSize!==(b.encoderHiddenSize??b.hiddenSize))throw new x("INVALID_CHECKPOINT","Condition and DiT hidden widths differ");if(b.inChannels!==3*b.latentChannels)throw new x("INVALID_CHECKPOINT","Text-to-music DiT expects two context blocks and one latent block");let y,k;if(t.repaint!==void 0){if(t.repaint.sourceLatents.length!==t.frames*b.latentChannels)throw new x("INTERNAL_INVARIANT",`Repaint sourceLatents has ${t.repaint.sourceLatents.length} values, expected ${t.frames*b.latentChannels}`);let z=await Me(e.ace,t.frames,{...t.signal===void 0?{}:{signal:t.signal}}),U=kt({frames:t.frames,startSeconds:t.repaint.startSeconds,endSeconds:t.repaint.endSeconds}),se=St(t.repaint.mode,t.repaint.strength),Te=In(U.mask,t.repaint.crossfadeFrames??se.crossfadeFrames);y=Tn({frames:t.frames,channels:b.latentChannels,sourceLatents:t.repaint.sourceLatents,silenceLatents:z,mask:U.mask,chunkMaskMode:t.repaint.chunkMaskMode});let Le=h(t.repaint.sourceLatents,"repaint.cleanSrc"),pe=new Uint32Array(t.frames);for(let ht=0;ht<t.frames;ht+=1)pe[ht]=U.mask[ht]?1:0;let de=R(r,pe,"repaint.mask");c.push(de);let Ce=h(Te,"repaint.softMask");k={cleanSrcBuffer:Le,maskBuffer:de,softMaskBuffer:Ce,injectionRatio:t.repaint.injectionRatio??se.injectionRatio}}else if(t.taskContext!==void 0){if(t.taskContext.sourceLatents!==void 0&&t.taskContext.sourceLatents.length!==t.frames*b.latentChannels)throw new x("INTERNAL_INVARIANT",`Task sourceLatents has ${t.taskContext.sourceLatents.length} values, expected ${t.frames*b.latentChannels}`);let z=await Me(e.ace,t.frames+8,{...t.signal===void 0?{}:{signal:t.signal}}),U=t.taskContext.sourceLatents,se=t.taskContext.hints;if(se!==void 0){if(t.taskContext.task!=="cover"||se.length!==t.frames*b.latentChannels)throw new x("INTERNAL_INVARIANT",`Precomputed hints are for cover and must hold ${t.frames} frames`);U=se}else t.taskContext.task==="cover"&&U!==void 0&&(d?.("cover-hints",0,1),U=await ua(l,e.ace,U,t.frames,z,t.signal===void 0?{}:{signal:t.signal}),d?.("cover-hints",1,1));y=$n({task:t.taskContext.task,frames:t.frames,channels:b.latentChannels,sourceLatents:U,silenceLatents:z,repaintMask:t.taskContext.repaintMask,chunkMaskMode:t.taskContext.chunkMaskMode})}else y=await Kr(e.ace,t.frames,{...t.signal===void 0?{}:{signal:t.signal}});let E;if(m!==void 0){let z=await Me(e.ace,t.frames,{...t.signal===void 0?{}:{signal:t.signal}});E=h(Fn(y,z,t.frames,b.latentChannels),"generation.nonCoverContext")}let S=At(t.frames,b.latentChannels,t.seed),N=n,v;if(a>0){let z=Bn(n,a);N=n.slice(z.index);let U=b.latentChannels,Te=(t.taskContext?.task==="cover"?t.taskContext.sourceLatents:void 0)??Float32Array.from({length:t.frames*U},(Le,pe)=>{let de=Math.floor(pe/U);return y[de*2*U+pe%U]});v=En(Te,S,z.timestep)}let T=m===void 0?N.length:Rn(N.length,s),I=p.lyricTokens+p.promptTokens,L=m===void 0?I:m.lyricTokens+m.promptTokens,F,j;if(u!==void 0){let z=_.descriptor.nullConditionWeight,U=await Je(e.ace,_.descriptor.tensorPaths.get(z.name)??_.descriptor.tensorPath,z,t.signal),se=z.dtype==="BF16"?ie(new Uint16Array(U)):new Float32Array(U),Te=(Le,pe)=>{let de=new Float32Array(Le*se.length);for(let Ce=0;Ce<Le;Ce+=1)de.set(se,Ce*se.length);return h(de,pe)};F=Te(I,"generation.nullCondition"),m!==void 0&&(j=Te(L,"generation.nullCondition.nonCover"))}let W={frames:t.frames,encoderSeq:I,timestepChannels:256},O={...W,encoderSeq:L},$=m?.hidden,M=pt(t.frames,b.patchSize),V=me(b.headDim,Array.from({length:M/b.patchSize},(z,U)=>U),b.ropeTheta);w=new Er(r,b,{...W,encoderSeq:Math.max(I,L)},{adapterWidth:Ws(t.adapters)});let X=h(new Float32Array(1),"generation.noBias"),mt=h(new Float32Array(256),"generation.tFrequencies"),oe={contextLatents:h(y,"generation.context"),encoderHidden:p.hidden,timestepRFrequencies:h(wt([0],256),"generation.rFrequencies"),cos:h(V.cos,"generation.cos"),sin:h(V.sin,"generation.sin"),maskBuffer:X,noBias:X};g=await ta(l,{schedule:N,noise:S,...v===void 0?{}:{initialLatent:v},frames:t.frames,channels:b.latentChannels,velocityFrames:M,guidance:u,dcw:Sn(_.descriptor.config.isTurbo,t.dcw),repaint:k,...t.signal===void 0?{}:{signal:t.signal},predictVelocity:async(z,U,se,Te,Le)=>{let pe=wt([U],256);r.queue.writeBuffer(mt,0,pe.buffer,pe.byteOffset,pe.byteLength);let de=$!==void 0&&se>=T,Ce=de?$:oe.encoderHidden,Ba=Le==="uncond"?(de?j:F)??Ce:Ce;await ea(l,_,w,{...oe,contextLatents:de&&E!==void 0?E:oe.contextLatents,encoderHidden:Ba,latent:z,timestepFrequencies:mt,output:Te},de?O:W,{...t.signal===void 0?{}:{signal:t.signal},...t.adapters===void 0?{}:{adapters:t.adapters},onLayerComplete:(Fa,Ma)=>d?.(`dit.step.${se+1}${Le==="uncond"?".uncond":""}`,Fa+1,Ma)})},onStep:(z,U)=>d?.("sampling",z,U)});let Oe=await he(r,g.latent,t.frames*b.latentChannels*4),Mt=new Float32Array(Oe.buffer.slice(Oe.byteOffset,Oe.byteOffset+Oe.byteLength));p.dispose(),p=void 0,m?.dispose(),m=void 0,w.dispose(),w=void 0;for(let z of c)z.destroy();c.length=0,t.signal?.throwIfAborted(),d?.("vae",0,1);let Se=await xa(r,e.vae,{...t.signal===void 0?{}:{signal:t.signal}});try{if(Se.descriptor.config.inputChannels!==b.latentChannels||Se.descriptor.config.audioChannels!==2)throw new x("INVALID_CHECKPOINT","DiT latent and VAE audio dimensions are incompatible");let z=await g.toChannelMajor(l),U=await _a(l,z,t.frames,Se.weights,Se.descriptor.config,t.signal===void 0?{}:{signal:t.signal});return d?.("vae",1,1),{pcm:U.pcm,latents:Mt,sampleRate:48e3,audioChannels:Se.descriptor.config.audioChannels,samplesPerChannel:U.samples}}finally{Se.dispose()}}finally{p?.dispose(),m?.dispose(),w?.dispose(),g?.dispose(),i?.dispose();for(let _ of c)_.destroy();l.clear()}}var ka=[1,3,9];function vd(r,e,t,n,o,s={}){let a=r.device,i=it(o),u=[],d=[],l=(k,E,S,N)=>Ns(r,{source:E,weight:k.weight,...k.weight2===void 0?{}:{weight2:k.weight2},bias:k.bias,result:S},{...N,useBias:k.useBias,...k.splitChannel===void 0?{}:{splitChannel:k.splitChannel}}),f=(k,E,S)=>{let N=P(a,k*E,`vae-enc.${S}`);return d.push(N),N},p=o.encoderHiddenSize,m=f(p,t,"conv1"),c=p,h=t;u.push(...l(n.conv1,e,m,{inChannels:o.audioChannels,outChannels:p,inFrames:t,outFrames:t,kernelSize:7,padding:3}));for(let k=0;k<o.downsamplingRatios.length;k+=1){let E=n.blocks[k];if(E===void 0)throw new Error(`Missing encoder block ${k}`);let S=i[k];if(S===void 0)throw new Error(`Missing encoder stage info ${k}`);let N=o.downsamplingRatios[k],v=S.inputChannels,T=S.outputChannels;for(let W=0;W<ka.length;W+=1){let O=E.residual[W];if(O===void 0)throw new Error(`Missing residual unit ${W}`);let $=ka[W],M=Math.floor(6*$/2),V=`s${k}.r${W}`,X=f(v,h,`${V}.snake1`);u.push(Ae(r,{source:m,alpha:O.snake1.alpha,beta:O.snake1.beta,result:X},v,h));let oe=at({inChannels:v,outChannels:v,frames:h,kernelSize:7,dilation:$,padding:M}),Oe=f(v,oe,`${V}.conv1`);u.push(...l(O.conv1,X,Oe,{inChannels:v,outChannels:v,inFrames:h,outFrames:oe,kernelSize:7,dilation:$,padding:M}));let Mt=f(v,oe,`${V}.snake2`);u.push(Ae(r,{source:Oe,alpha:O.snake2.alpha,beta:O.snake2.beta,result:Mt},v,oe));let Se=f(v,oe,`${V}.conv2`);u.push(...l(O.conv2,Mt,Se,{inChannels:v,outChannels:v,inFrames:oe,outFrames:oe,kernelSize:1}));let z=f(v,oe,`${V}.add`);u.push(yr(r,{skip:m,delta:Se,result:z},v,h,oe)),m=z,h=oe}let I=f(v,h,`s${k}.snake`);u.push(Ae(r,{source:m,alpha:E.snake1.alpha,beta:E.snake1.beta,result:I},v,h));let L={inChannels:v,outChannels:T,frames:h,kernelSize:2*N,stride:N,padding:Math.ceil(N/2)},F=at(L),j=f(T,F,`s${k}.down`);u.push(...l(E.conv1,I,j,{inChannels:v,outChannels:T,inFrames:h,outFrames:F,kernelSize:2*N,stride:N,padding:Math.ceil(N/2)})),m=j,c=T,h=F}let w=f(c,h,"final.snake");u.push(Ae(r,{source:m,alpha:n.snake1.alpha,beta:n.snake1.beta,result:w},c,h));let g=o.latentChannels??64,_=2*g,b=f(_,h,"conv2");u.push(...l(n.conv2,w,b,{inChannels:c,outChannels:_,inFrames:h,outFrames:h,kernelSize:3,padding:1}));let y=f(g,h,"latent");return u.push(Ts(r,{source:b,...s.noiseBuffer===void 0?{}:{noise:s.noiseBuffer},latent:y},h,g,s.sample??!1)),{dispatches:u,owned:d,output:y,frames:h}}function Nd(r){let e=1,t=0;return it(r).forEach((o,s)=>{t=Math.max(t,o.inputChannels/e),e*=r.downsamplingRatios[s]}),t}async function Sa(r,e,t,n,o,s={}){let a=r.device,i=o.audioChannels,u=o.latentChannels??64,d=Pn(o);if(e.length<i*t)throw new RangeError(`PCM holds ${e.length} values, fewer than ${i} \xD7 ${t}`);let l=Math.min(a.limits.maxStorageBufferBindingSize,a.limits.maxBufferSize),f=Math.floor(l/(4*Nd(o)))-d,p=s.chunkSamples??Math.max(d,Math.floor(Math.min(f,mr)/d)*d),m=On(t,{chunkSamples:p,...s.overlapSamples===void 0?{}:{overlapSamples:s.overlapSamples}}),c=[],h=0;for(let[_,b]of m.entries()){s.signal?.throwIfAborted();let y=b.windowEnd-b.windowStart,k=new Float32Array(i*y);for(let N=0;N<i;N+=1){let v=N*t+b.windowStart;k.set(e.subarray(v,v+y),N*y)}let E=[R(a,k,"vae-encode.window")],S;try{let N;if(s.sample===!0){let W=At(Math.ceil(y/d)+2,u,(s.seed??0)+_);N=R(a,W,"vae-encode.noise"),E.push(N)}S=vd(r,E[0],y,n,o,{sample:s.sample===!0,...N===void 0?{}:{noiseBuffer:N}}),H(a,S.dispatches,"vae-encode.window");let v=await he(a,S.output,S.frames*u*4),T=new Float32Array(v.buffer,v.byteOffset,S.frames*u),I=y/S.frames,L=Math.round((b.coreStart-b.windowStart)/I),F=Math.round((b.windowEnd-b.coreEnd)/I),j=T.slice(L*u,(S.frames-F)*u);c.push(j),h+=j.length/u}finally{if(S!==void 0){for(let N of S.dispatches)q(N);for(let N of S.owned)N.destroy()}for(let N of E)N.destroy()}}let w=new Float32Array(h*u),g=0;for(let _ of c)w.set(_,g),g+=_.length;return{latents:w,frames:h}}var Tr=64,Id=`
struct Params {
  rows: u32,
  in_features: u32,
  out_features: u32,
  use_bias: u32,
  first_feature: u32,
  result_stride: u32,
  _pad0: u32,
  _pad1: u32,
}

@group(0) @binding(0) var<storage, read> source: array<f32>;
@group(0) @binding(1) var<storage, read> weight: array<u32>;
@group(0) @binding(2) var<storage, read> bias: array<f32>;
@group(0) @binding(3) var<storage, read_write> result: array<f32>;
@group(0) @binding(4) var<uniform> params: Params;

var<workgroup> partial: array<f32, ${Tr}>;

@compute @workgroup_size(${Tr})
fn main(
  @builtin(workgroup_id) group_id: vec3<u32>,
  @builtin(num_workgroups) groups: vec3<u32>,
  @builtin(local_invocation_index) lane: u32,
) {
  let output = group_id.x + group_id.y * groups.x;
  let in_range = output < params.rows * params.out_features;
  let row = output / params.out_features;
  let feature = output % params.out_features;
  let pairs = params.in_features / 2u;
  var sum = 0.0;
  if (in_range) {
    let source_base = row * params.in_features;
    let weight_base = feature * pairs;
    for (var pair = lane; pair < pairs; pair += ${Tr}u) {
      let packed = weight[weight_base + pair];
      let low = bitcast<f32>(packed << 16u);
      let high = bitcast<f32>(packed & 0xffff0000u);
      sum += source[source_base + 2u * pair] * low + source[source_base + 2u * pair + 1u] * high;
    }
  }
  partial[lane] = sum;
  workgroupBarrier();
  for (var stride = ${Tr/2}u; stride > 0u; stride = stride / 2u) {
    if (lane < stride) {
      partial[lane] += partial[lane + stride];
    }
    workgroupBarrier();
  }
  if (lane == 0u && in_range) {
    var value = partial[0];
    if (params.use_bias != 0u) {
      value += bias[feature];
    }
    result[row * params.result_stride + params.first_feature + feature] = value;
  }
}
`;function oo(r,e,t,n){if(t.inFeatures%2!==0)throw new x("INTERNAL_INVARIANT",`A bfloat16 linear packs pairs, so ${t.inFeatures} input features must be even`);let o=r.pipeline("linear_bf16",Id),s=C(r.device,Uint32Array.from([t.rows,t.inFeatures,t.outFeatures,n?1:0,t.firstFeature??0,t.resultStride??t.outFeatures,0,0]),"linear_bf16.params");return{label:"linear_bf16",pipeline:o,bindGroup:r.device.createBindGroup({label:"linear_bf16",layout:o.getBindGroupLayout(0),entries:[e.source,e.weight,e.bias,e.result,s].map((a,i)=>({binding:i,resource:{buffer:a}}))}),workgroups:B(t.rows*t.outFeatures,1),owned:[s]}}var Lr=64,Ea=`
@compute @workgroup_size(${Lr})
fn main(
  @builtin(global_invocation_id) global_id: vec3<u32>,
  @builtin(num_workgroups) groups: vec3<u32>,
) {
  let index = global_id.x + global_id.y * groups.x * ${Lr}u;`,Td=`
struct Params {
  tokens: u32,
  hidden: u32,
  first_row: u32,
  rows: u32,
}

@group(0) @binding(0) var<storage, read> ids: array<u32>;
@group(0) @binding(1) var<storage, read> table: array<u32>;
@group(0) @binding(2) var<storage, read_write> result: array<f32>;
@group(0) @binding(3) var<uniform> params: Params;
${Ea}
  if (index >= params.tokens * params.hidden) {
    return;
  }
  let token = index / params.hidden;
  let column = index % params.hidden;
  let id = ids[token];
  if (id < params.first_row || id >= params.first_row + params.rows) {
    return;
  }
  let element = (id - params.first_row) * params.hidden + column;
  let packed = table[element / 2u];
  if (element % 2u == 0u) {
    result[index] = bitcast<f32>(packed << 16u);
  } else {
    result[index] = bitcast<f32>(packed & 0xffff0000u);
  }
}
`,Ld=`
struct Params {
  rows: u32,
  width: u32,
  source_row: u32,
  target_row: u32,
}

@group(0) @binding(0) var<storage, read> source: array<f32>;
@group(0) @binding(1) var<storage, read_write> destination: array<f32>;
@group(0) @binding(2) var<uniform> params: Params;
${Ea}
  if (index >= params.rows * params.width) {
    return;
  }
  destination[params.target_row * params.width + index] =
    source[params.source_row * params.width + index];
}
`;function va(r,e,t){let n=r.pipeline("embedding_bf16",Td),o=C(r.device,Uint32Array.from([t.tokens,t.hidden,t.firstRow,t.rows]),"embedding_bf16.params");return{label:"embedding_bf16",pipeline:n,bindGroup:r.device.createBindGroup({label:"embedding_bf16",layout:n.getBindGroupLayout(0),entries:[e.ids,e.table,e.result,o].map((s,a)=>({binding:a,resource:{buffer:s}}))}),workgroups:B(t.tokens*t.hidden,Lr),owned:[o]}}function Cr(r,e,t){let n=r.pipeline("copy_rows",Ld),o=C(r.device,Uint32Array.from([t.rows,t.width,t.sourceRow,t.targetRow]),"copy_rows.params");return{label:"copy_rows",pipeline:n,bindGroup:r.device.createBindGroup({label:"copy_rows",layout:n.getBindGroupLayout(0),entries:[e.source,e.target,o].map((s,a)=>({binding:a,resource:{buffer:s}}))}),workgroups:B(t.rows*t.width,Lr),owned:[o]}}var so=class{capacity;positionOffset;keys;values;length=0;disposed=!1;constructor(e,t,n,o=0){this.capacity=n,this.positionOffset=o;let{numHiddenLayers:s,kvHeads:a,headDim:i}=t.config,u=d=>Array.from({length:s},(l,f)=>P(e,n*a*i,`lm.${d}.${f}`));this.keys=u("keys"),this.values=u("values")}dispose(){if(!this.disposed){for(let e of[...this.keys,...this.values])e.destroy();this.disposed=!0}}},$r=class{cache;weights;scratch;lastHidden;logits;noBias;constructor(e,t){this.cache=e,this.weights=t;let{hiddenSize:n,vocabSize:o}=t.config;this.lastHidden=P(e.device,n,"lm.lastHidden"),this.logits=P(e.device,o,"lm.logits"),this.noBias=R(e.device,new Float32Array(1),"lm.noBias")}createSequence(e,t=0){return new so(this.cache.device,this.weights,e,t)}scratchFor(e){return(this.scratch===void 0||this.scratch.seq<e)&&(this.scratch?.dispose(),this.scratch=new ke(this.cache.device,this.weights.config,e)),this.scratch}async forward(e,t,n={}){let{device:o}=this.cache,{config:s,layers:a}=this.weights,{hiddenSize:i,intermediateSize:u,heads:d,kvHeads:l,headDim:f,rmsNormEps:p,vocabSize:m}=s,c=t.length,h=e.length;if(c<1)throw new x("INTERNAL_INVARIANT","No tokens to run");if(h+c>e.capacity)throw new x("INTERNAL_INVARIANT",`The sequence holds ${e.capacity} tokens; ${h+c} were asked for`);for(let $=0;$<c;$+=1){let M=t[$];if(!Number.isInteger(M)||M<0||M>=m)throw new x("INTERNAL_INVARIANT",`Token ${M} is outside the vocabulary`)}n.signal?.throwIfAborted();let w=this.scratchFor(c),g=[],_=$=>(g.push($),$),b=_(R(o,Uint32Array.from(t),"lm.ids")),y=_(P(o,c*i,"lm.hidden")),k=me(f,Array.from({length:c},($,M)=>e.positionOffset+h+M),s.ropeTheta),E=_(R(o,k.cos,"lm.cos")),S=_(R(o,k.sin,"lm.sin")),N=n.allLogits===!0,v=N?_(P(o,c*m,"lm.allLogits")):this.logits,T=this.noBias,I=this.cache,L=($,M,V,X,mt)=>oo(I,{source:$,weight:M,bias:T,result:V},{rows:c,inFeatures:X,outFeatures:mt},!1),F=this.weights.embedding.map($=>va(I,{ids:b,table:$.buffer,result:y},{tokens:c,hidden:i,firstRow:$.firstRow,rows:$.rows})),j=l*f;for(let[$,M]of a.entries()){let V=e.keys[$],X=e.values[$];F.push(K(I,{source:y,weight:M.inputNorm,result:w.normed},{rows:c,cols:i},p),L(w.normed,M.q,w.q,i,d*f),L(w.normed,M.k,w.k,i,j),L(w.normed,M.v,w.v,i,j),K(I,{source:w.q,weight:M.qNorm,result:w.qNormed},{rows:c*d,cols:f},p),K(I,{source:w.k,weight:M.kNorm,result:w.kNormed},{rows:c*l,cols:f},p),Ie(I,{source:w.qNormed,cos:E,sin:S,result:w.qRoped},{heads:d,seq:c,headDim:f},"seq-major"),Ie(I,{source:w.kNormed,cos:E,sin:S,result:w.kRoped},{heads:l,seq:c,headDim:f},"seq-major"),Cr(I,{source:w.kRoped,target:V},{rows:c,width:j,sourceRow:0,targetRow:h}),Cr(I,{source:w.v,target:X},{rows:c,width:j,sourceRow:0,targetRow:h}),Ke(I,{query:w.qRoped,key:V,value:X,mask:T,result:w.context},{heads:d,kvHeads:l,headDim:f,seq:c,keySeq:h+c},{kind:"causal",offset:h}),L(w.context,M.o,w.attnOut,d*f,i),xe(I,{delta:w.attnOut,modulation:T,hidden:y},{rows:c,cols:i},void 0),K(I,{source:y,weight:M.postAttentionNorm,result:w.mlpNormed},{rows:c,cols:i},p),L(w.mlpNormed,M.mlpGate,w.gate,i,u),L(w.mlpNormed,M.mlpUp,w.up,i,u),ft(I,{gate:w.gate,up:w.up,result:w.fused},c*u),L(w.fused,M.mlpDown,w.mlpOut,u,i),xe(I,{delta:w.mlpOut,modulation:T,hidden:y},{rows:c,cols:i},void 0))}F.push(K(I,{source:y,weight:this.weights.norm,result:w.output},{rows:c,cols:i},p));let W=N?c:1,O=w.output;N||(F.push(Cr(I,{source:w.output,target:this.lastHidden},{rows:1,width:i,sourceRow:c-1,targetRow:0})),O=this.lastHidden);for(let $ of this.weights.head)F.push(oo(I,{source:O,weight:$.buffer,bias:T,result:v},{rows:W,inFeatures:i,outFeatures:$.rows,firstFeature:$.firstRow,resultStride:m},!1));try{H(o,F,"lm.forward"),e.length=h+c;let $=await he(o,v,W*m*4);return new Float32Array($.buffer.slice($.byteOffset,$.byteOffset+$.byteLength))}finally{for(let $ of F)q($);for(let $ of g)$.destroy()}}dispose(){this.scratch?.dispose(),this.scratch=void 0,this.lastHidden.destroy(),this.logits.destroy(),this.noBias.destroy()}};async function ao(r,e){let{prompt:t,maxNewTokens:n}=e;if(t.length===0)throw new x("INTERNAL_INVARIANT","The LM needs a prompt");let o=e.unconditional!==void 0&&(e.cfgScale??1)>1?{prompt:e.unconditional,scale:e.cfgScale??1}:void 0,s=Math.max(t.length,o?.prompt.length??0),a=r.createSequence(t.length+n,s-t.length),i=o===void 0?void 0:r.createSequence(o.prompt.length+n,s-o.prompt.length),u=sr(e.seed),d=new Set(e.stopTokens),l=[...t],f=[],p=e.signal===void 0?{}:{signal:e.signal};try{let m=await r.forward(a,t,p),c=i===void 0||o===void 0?void 0:await r.forward(i,o.prompt,p);for(let h=0;h<n;h+=1){e.signal?.throwIfAborted(),c!==void 0&&o!==void 0&&nr(m,c,o.scale,e.constraint?.cfgValid),e.constraint?.apply(m,l);let w=or(m,l,e.sampling,u);if(e.constraint?.update(w),f.push(w),l.push(w),e.onToken?.(w,h),d.has(w)||h+1===n)break;m=await r.forward(a,[w],p),i!==void 0&&(c=await r.forward(i,[w],p))}return f}finally{a.dispose(),i?.dispose()}}var Cd=4096,Na=Cd-64,io=600*5+500;async function Ia(r,e,t){let n=e.tokenId("<|im_end|>");if(n===void 0)throw new Error("The LM tokenizer lacks <|im_end|>");let o=[n,e.padTokenId],s={temperature:t.temperature??.85,topK:t.topK===0?void 0:t.topK,topP:t.topP===void 0?.9:t.topP>=1?void 0:t.topP,repetitionPenalty:t.repetitionPenalty??1},a=t.useConstrainedDecoding!==!1,i=t.userMetadata===void 0?void 0:Object.fromEntries(Object.entries(t.userMetadata).map(([c,h])=>[c,String(h)])),u,d;if(!dr(i)&&t.useCotMetas!==!1){let c=await ao(r,{prompt:e.encode(er(t.caption,t.lyrics)),maxNewTokens:Math.min(io,Na),cfgScale:1,sampling:s,seed:t.seed,stopTokens:o,constraint:a?new Ve(e,{phase:"cot",stopAtReasoning:!0,userMetadata:i,skipCaption:t.useCotCaption===!1,skipLanguage:t.useCotLanguage===!1}):void 0,signal:t.signal,onToken:(h,w)=>t.onProgress?.("cot",w+1,io)});d=e.decode(c),u=xt(d).metadata}else u={...i??{}};let l=t.targetDuration;if((l===void 0||l<=0)&&u.duration!==void 0){let c=Number(u.duration);Number.isFinite(c)&&c>0&&(l=c)}if(t.inferType==="dit")return{metadata:u,audioCodes:"",cotText:d,codesCot:void 0};let f=ur(u),p=Math.min(l!==void 0&&l>0?Math.trunc(Math.max(10,Math.min(600,l))*5)+10:io,Na),m=await ao(r,{prompt:e.encode(tr(t.caption,t.lyrics,f)),unconditional:e.encode(rr(t.negativePrompt??ot)),cfgScale:t.cfgScale??2,maxNewTokens:p,sampling:s,seed:t.seed+1,stopTokens:o,constraint:a?new Ve(e,{phase:"codes",targetDuration:l,skipCaption:!0,skipLanguage:!0}):void 0,signal:t.signal,onToken:(c,h)=>t.onProgress?.("codes",h+1,p)});return{metadata:u,audioCodes:xt(e.decode(m)).audioCodes,cotText:d,codesCot:f}}function $d(r){let e=new Uint32Array(r.buffer,r.byteOffset,r.length),t=new Uint16Array(r.length);for(let n=0;n<r.length;n+=1){let o=e[n],s=(o&2139095040)===2139095040&&(o&8388607)!==0;t[n]=s?32704:o+32767+(o>>>16&1)>>>16&65535}return t}function Ta(r,e){if(r.dtype==="BF16")return e;let t=$d(Ze(e,r.dtype));return new Uint8Array(t.buffer)}function Rd(r,e){return r.dtype==="BF16"?ie(new Uint16Array(e.slice().buffer)):Ze(e,r.dtype)}async function La(r,e,t={}){let n=t.tensorPath??"model.safetensors",o=t.signal===void 0?{}:{signal:t.signal},[s,a]=await Promise.all([e.readJson("config.json",t.signal),ee(e,n,o)]),i=a.tensors.has("model.embed_tokens.weight")?"model.":"",u=hr(s,a,n,i),{config:d}=u,l=a.tensors.get("lm_head.weight");if(l!==void 0&&l.shape.join()!==[d.vocabSize,d.hiddenSize].join())throw new x("INVALID_CHECKPOINT",`lm_head.weight is [${l.shape.join(", ")}]`);if(d.hiddenSize%2!==0||d.intermediateSize%2!==0)throw new x("INVALID_CHECKPOINT","bfloat16 packing needs even feature counts");let f=d.hiddenSize*2,p=Math.min(t.maxChunkBytes??r.limits.maxStorageBufferBindingSize,r.limits.maxBufferSize),m=Math.floor(p/f);if(m<1)throw new x("DEVICE_LIMIT_EXCEEDED","One embedding row exceeds a binding");let c=l===void 0?[u.embedding]:[u.embedding,l],h=u.weights.reduce((b,y)=>b+y.shape.reduce((k,E)=>k*E,2),0)+c.length*d.vocabSize*f,w=[],g=0,_=(b,y)=>{let k=R(r,b,y);return w.push(k),g+=b.byteLength,t.onProgress?.(g,h,y),k};try{let b=new Map;for(let T of te(u.weights,{maxRunBytes:64*1024*1024})){t.signal?.throwIfAborted();let I=await e.readRange(n,T.start,T.endExclusive,t.signal);for(let L of T.tensors){let F=new Uint8Array(I,L.byteStart-T.start,L.byteLength);b.set(L.name,L.name.endsWith("norm.weight")?_(Rd(L,F),L.name):_(Ta(L,F),L.name))}}let y=T=>{let I=b.get(T);if(I===void 0)throw new x("INTERNAL_INVARIANT",`LM weight ${T} was not uploaded`);return I},k=Array.from({length:d.numHiddenLayers},(T,I)=>{let L=`${i}layers.${I}.`;return{inputNorm:y(`${L}input_layernorm.weight`),q:y(`${L}self_attn.q_proj.weight`),k:y(`${L}self_attn.k_proj.weight`),v:y(`${L}self_attn.v_proj.weight`),o:y(`${L}self_attn.o_proj.weight`),qNorm:y(`${L}self_attn.q_norm.weight`),kNorm:y(`${L}self_attn.k_norm.weight`),postAttentionNorm:y(`${L}post_attention_layernorm.weight`),mlpGate:y(`${L}mlp.gate_proj.weight`),mlpUp:y(`${L}mlp.up_proj.weight`),mlpDown:y(`${L}mlp.down_proj.weight`)}}),E=async T=>{let I=[],L=T.byteLength/d.vocabSize;for(let F=0;F<d.vocabSize;F+=m){t.signal?.throwIfAborted();let j=Math.min(m,d.vocabSize-F),W=T.byteStart+F*L,O=await e.readRange(n,W,W+j*L,t.signal);I.push({buffer:_(Ta(T,new Uint8Array(O)),`${T.name}[${F}]`),firstRow:F,rows:j})}return I},S=await E(u.embedding),N=l===void 0?S:await E(l),v=!1;return{config:d,layers:k,norm:y(`${i}norm.weight`),embedding:S,head:N,tiedHead:l===void 0,residentBytes:w.reduce((T,I)=>T+I.size,0),dispose:()=>{if(!v){for(let T of w)T.destroy();v=!0}}}}catch(b){for(let y of w)y.destroy();throw b}}function Bd(r,e,t,n,o){let s=new Float32Array(t*o);for(let a=0;a<t;a+=1)for(let i=0;i<n;i+=1){let u=r[a*n+i];if(u!==0)for(let d=0;d<o;d+=1)s[a*o+d]=s[a*o+d]+u*e[i*o+d]}return s}async function Ca(r,e,t={}){let n=await Ct(e,{tensorFile:t.tensorFile,signal:t.signal}),o=new Map,s=[...n.modules,...n.unmapped].flatMap(c=>c.tensors),a=0;for(let c of te(s,{maxRunBytes:32*1024*1024})){t.signal?.throwIfAborted();let h=await e.readRange(n.tensorPath,c.start,c.endExclusive,t.signal);for(let w of c.tensors)o.set(w.name,Ze(new Uint8Array(h,w.byteStart-c.start,w.byteLength),w.dtype)),a+=J(w.shape)*4,t.onProgress?.(a,n.weightBytesF32,w.name)}let i=c=>{let h=o.get(c);if(h===void 0)throw new x("INTERNAL_INVARIANT",`LoKr tensor ${c} was not read`);return h},u=c=>c.kind==="full"?i(c.weight.name):Bd(i(c.a.name),i(c.b.name),c.rows,c.rank,c.cols);for(let c of n.unmapped)if(u(c.w1).some(h=>h!==0)&&u(c.w2).some(h=>h!==0))throw new x("INVALID_CHECKPOINT",`LoKr ${c.lycorisName} changes a module outside the DiT's attention and MLP linears`);let d=[],l=new Map,f=0;try{for(let c of n.modules){let{layerIndex:h,moduleName:w,w1:g,w2:_}=c;if(h===void 0||w===void 0)continue;let b=R(r,u(g),`lokr.${c.lycorisName}.w1`);d.push(b);let y=R(r,u(_),`lokr.${c.lycorisName}.w2`);d.push(y);let k;c.doraScale!==void 0&&(k=R(r,i(c.doraScale.name),`lokr.${c.lycorisName}.dora_scale`),d.push(k));let E=l.get(h)??new Map;E.set(w,{kind:"lokr",w1:b,w2:y,a:g.rows,b:g.cols,c:_.rows,d:_.cols,inFeatures:c.inFeatures,outFeatures:c.outFeatures,scale:c.scale,dora:k===void 0?void 0:{magnitude:k,style:"lycoris"}}),l.set(h,E),f=Math.max(f,g.cols*_.rows)}}catch(c){for(let h of d)h.destroy();throw c}let p=new Map([...l].map(([c,h])=>[c,{modules:h}])),m=!1;return{kind:"lokr",descriptor:n,scale:t.scale??1,intermediateWidth:f,getLayer:c=>p.get(c),dispose:()=>{if(!m){for(let c of d)c.destroy();m=!0}}}}async function $a(r,e,t={}){let n=await qn(e,{configFile:t.configFile,tensorFile:t.tensorFile,signal:t.signal}),o=new le(r),s=new Map;try{let a=n.weightBytesF32,i=0;for(let l of te(n.allTensors,{maxRunBytes:32*1024*1024})){t.signal?.throwIfAborted();let f=await e.readRange(n.tensorPath,l.start,l.endExclusive,t.signal);for(let p of l.tensors)t.signal?.throwIfAborted(),o.upload(p.name,new Uint8Array(f,p.byteStart-l.start,p.byteLength),{precision:"f32",shape:p.shape,sourceDtype:p.dtype,...t.signal===void 0?{}:{signal:t.signal}}),i+=J(p.shape)*4,t.onProgress?.(i,a,p.name)}let u=0;for(let[l,f]of n.layers.entries()){let p=new Map;for(let[m,c]of f.modules.entries()){let h=w=>{let g=o.get(w);if(g===void 0)throw new Error(`LoRA tensor ${w} was not uploaded`);return g.buffer};p.set(m,{kind:"lora",loraA:h(c.loraA.name),loraB:h(c.loraB.name),loraBias:c.loraBias===void 0?void 0:h(c.loraBias.name),rank:c.rank,inFeatures:c.inFeatures,outFeatures:c.outFeatures,scale:c.scale,dora:c.magnitude===void 0?void 0:{magnitude:h(c.magnitude.name),style:"peft"}}),u=Math.max(u,c.rank)}s.set(l,{modules:p})}let d=!1;return{kind:"lora",descriptor:n,rank:u,scale:t.scale??1,intermediateWidth:u,getLayer:l=>s.get(l),dispose:()=>{d||(o.dispose(),d=!0)}}}catch(a){throw o.dispose(),a}}async function Ra(r,e,t={}){let n=t.format,o;if(n===void 0)try{await Ct(e,{tensorFile:t.tensorFile??Lt,signal:t.signal}),n="lokr"}catch(a){if(!(a instanceof Q)&&!(a instanceof A))throw a;o=a,n="peft"}let s={tensorFile:t.tensorFile,scale:t.scale,signal:t.signal,onProgress:t.onProgress};if(n==="lokr")return Ca(r,e,s);try{return await $a(r,e,{...s,configFile:t.configFile})}catch(a){throw o===void 0?a:new x("INVALID_CHECKPOINT",`Not a PEFT LoRA (${a instanceof Error?a.message:String(a)}) nor a LoKr (${o.message})`,{cause:a})}}var uo="19671f406d603126926c1b7e2adc169acbcade22",Rr=class r{device;sources;engineCapabilities;engineVariant;engineConfig;adapters=new Map;planner;adaptersEnabled=!0;disposed=!1;constructor(e,t,n,o,s){this.device=e,this.sources=t,this.engineCapabilities=n,this.engineVariant=o,this.engineConfig=s}get capabilities(){return this.engineCapabilities}get variant(){return this.engineVariant}get isXl(){return Br(this.engineVariant)}get config(){return this.engineConfig}samplingOptions(e){let t=Fr(this.engineVariant);return{...e.schedule===void 0?t?{}:{schedule:Nn()}:{schedule:e.schedule},...e.guidance!==void 0?{guidance:e.guidance}:t?{}:{guidanceScale:e.guidanceScale??7},...e.dcw===void 0?{}:{dcw:e.dcw},...e.audioCoverStrength===void 0?{}:{audioCoverStrength:e.audioCoverStrength},...e.coverNoiseStrength===void 0?{}:{coverNoiseStrength:e.coverNoiseStrength}}}get loraLoaded(){return this.adapters.size>0}get loraScale(){return[...this.adapters.values()].at(-1)?.scale??1}get loras(){return[...this.adapters].map(([e,t])=>({name:e,kind:t.kind,scale:t.scale}))}get useLora(){return this.adaptersEnabled}async addLora(e,t={}){if(this.disposed)throw new Error("AceStepWebGpu engine is disposed");let n=t.name??"default";if(this.adapters.has(n))throw new Error(`Adapter name already in use: ${n}. Remove it first or pass another name.`);let o=await Ra(this.device,e,t),s=this.isDisposed()?"AceStepWebGpu engine is disposed":this.adapters.has(n)?`Adapter name already in use: ${n}`:void 0;if(s!==void 0)throw o.dispose(),new Error(s);return this.adapters.set(n,o),n}async loadLora(e,t={}){return this.addLora(e,t)}setLoraScale(e,t){let n=typeof e=="string"?e:[...this.adapters.keys()].at(-1),o=typeof e=="number"?e:t,s=n===void 0?void 0:this.adapters.get(n);if(s===void 0)throw new Error(n===void 0?"No LoRA adapter loaded":`Unknown adapter: ${n}`);if(o===void 0||!Number.isFinite(o))throw new Error(`Invalid LoRA scale: ${String(o)}`);s.scale=o}setUseLora(e){this.adaptersEnabled=e}removeLora(e){let t=this.adapters.get(e);if(t===void 0)throw new Error(`Unknown adapter: ${e}. Loaded: ${[...this.adapters.keys()].join(", ")}`);t.dispose(),this.adapters.delete(e)}unloadLora(){for(let e of this.adapters.values())e.dispose();this.adapters.clear()}ditMetas(e,t){return e.metas??Zt({bpm:e.bpm,keyscale:e.keyscale,timesignature:e.timeSignature,durationSeconds:t})}isDisposed(){return this.disposed}adapterInput(){return this.adaptersEnabled&&this.adapters.size>0?{adapters:[...this.adapters.values()]}:{}}static async create(e){let t=e.revision??uo,n=e.sources??{qwen:Ue({repo:"ACE-Step/Ace-Step1.5",revision:t,subdirectory:"Qwen3-Embedding-0.6B"}),ace:Ue({repo:"ACE-Step/Ace-Step1.5",revision:t,subdirectory:"acestep-v15-turbo"}),vae:Ue({repo:"ACE-Step/Ace-Step1.5",revision:t,subdirectory:"vae"})},o,s,a="turbo";try{let i=await n.ace.readJson("config.json");o=Ee(i),a=Ot(o,n.ace.id),s=Mr(o,n.ace.id)}catch{s={textToMusic:!0,lyrics:!0,repaint:!0,cover:!0,referenceAudio:!0,extract:!1,lego:!1,complete:!1,lora:!0}}return new r(e.device,n,s,a,o)}async generate(e){if(this.disposed)throw new Error("AceStepWebGpu engine is disposed");return this.planner!==void 0&&e.audioCodes===void 0?this.generateWithLm(e):this.generateDirect(e)}async generateDirect(e){if(e.audioCodes!==void 0)return this.cover(e);let t=e.durationSeconds??5,n=Math.max(1,Math.round(t*25)),o=e.seed??Math.floor(Math.random()*2147483647),s=e.lyrics??"[Instrumental]",a=this.ditMetas(e,t),i=e.language??"unknown",u={caption:e.prompt,lyrics:s,metas:a,language:i,frames:n,seed:o,...this.adapterInput(),...this.samplingOptions(e),...e.instruction===void 0?{}:{instruction:e.instruction},...e.signal===void 0?{}:{signal:e.signal},...e.onProgress===void 0?{}:{onProgress:e.onProgress}},d=await Ir(this.device,this.sources,u);return this.wrapResult(d,o)}get lmLoaded(){return this.planner!==void 0}async loadLm(e={}){if(this.disposed)throw new Error("AceStepWebGpu engine is disposed");let t=e.source??Ue({repo:"ACE-Step/Ace-Step1.5",revision:uo,subdirectory:"acestep-5Hz-lm-1.7B"}),[n,o]=await Promise.all([La(this.device,t,{maxChunkBytes:e.maxChunkBytes,signal:e.signal,onProgress:e.onProgress}),Pe.fromSource(t,e.signal)]);this.unloadLm(),this.planner={weights:n,model:new $r(new fe(this.device),n),tokenizer:o}}unloadLm(){this.planner!==void 0&&(this.planner.model.dispose(),this.planner.weights.dispose(),this.planner=void 0)}async planWithLm(e){if(this.planner===void 0)throw new Error("No 5 Hz LM loaded; call loadLm first");return Ia(this.planner.model,this.planner.tokenizer,{...e,seed:e.seed??Math.floor(Math.random()*2147483647)})}async generateWithLm(e){let t=e.seed??Math.floor(Math.random()*2147483647),n={},o=Number(e.bpm);e.bpm!==void 0&&Number.isFinite(o)&&o>0&&(n.bpm=Math.trunc(o));let s=e.keyscale?.trim();s&&s.toLowerCase()!=="n/a"&&(n.keyscale=s);let a=e.timeSignature?.trim();a&&a.toLowerCase()!=="n/a"&&(n.timesignature=a);let i=e.durationSeconds;i!==void 0&&i>0&&(n.duration=Math.trunc(i));let u=e.thinking!==!1,d=await this.planWithLm({caption:e.prompt,lyrics:e.lyrics??"",inferType:u?"llm_dit":"dit",temperature:e.lmTemperature,cfgScale:e.lmCfgScale,negativePrompt:e.lmNegativePrompt,topK:e.lmTopK,topP:e.lmTopP,useConstrainedDecoding:e.useConstrainedDecoding,targetDuration:i,userMetadata:n,useCotMetas:e.useCotMetas,useCotCaption:e.useCotCaption,useCotLanguage:e.useCotLanguage,seed:t,signal:e.signal,onProgress:(h,w,g)=>e.onProgress?.(`lm.${h}`,w,g)}),l=d.metadata,f=h=>h!==void 0&&h!==""&&h!=="N/A",p=Number.parseInt(String(l.bpm),10),m=Number.parseFloat(String(l.duration)),c={...e,seed:t,thinking:!1,prompt:e.useCotCaption!==!1&&l.caption?l.caption:e.prompt,bpm:n.bpm??(f(l.bpm)&&Number.isFinite(p)?p:e.bpm),keyscale:n.keyscale!==void 0?e.keyscale:f(l.keyscale)?l.keyscale:e.keyscale,timeSignature:n.timesignature!==void 0?e.timeSignature:f(l.timesignature)?l.timesignature:e.timeSignature,durationSeconds:n.duration!==void 0?i:f(l.duration)&&Number.isFinite(m)&&m>0?m:i,audioCodes:d.audioCodes===""?void 0:d.audioCodes};return{...await this.generateDirect(c),lm:d}}async repaint(e){if(this.disposed)throw new Error("AceStepWebGpu engine is disposed");let t=Math.round(e.sourceLatents.length/64),{leftFrames:n,rightFrames:o,frames:s,startSeconds:a,endSeconds:i}=Cn(t,e.startSeconds,e.endSeconds),u=s===t?e.sourceLatents:Et(e.sourceLatents,1,t*64,n*64,o*64),d=e.sourcePcm===void 0||s===t?e.sourcePcm:Et(e.sourcePcm,2,Math.floor(e.sourcePcm.length/2),n*1920,o*1920),l=e.seed??Math.floor(Math.random()*2147483647),f=e.lyrics??"[Instrumental]",p=this.ditMetas(e,s/25),m=e.language??"unknown",c={caption:e.prompt,lyrics:f,metas:p,language:m,frames:s,seed:l,repaint:{sourceLatents:u,startSeconds:a,endSeconds:i,...e.repaintMode===void 0?{}:{mode:e.repaintMode},...e.chunkMaskMode===void 0?{}:{chunkMaskMode:e.chunkMaskMode},...e.repaintStrength===void 0?{}:{strength:e.repaintStrength},...e.crossfadeFrames===void 0?{}:{crossfadeFrames:e.crossfadeFrames},...e.injectionRatio===void 0?{}:{injectionRatio:e.injectionRatio}},instruction:e.instruction??We("repaint"),...this.adapterInput(),...this.samplingOptions(e),...e.signal===void 0?{}:{signal:e.signal},...e.onProgress===void 0?{}:{onProgress:e.onProgress}},h=await Ir(this.device,this.sources,c),w=e.repaintMode??"balanced";if(d===void 0||w==="aggressive")return this.wrapResult(h,l);let g=Ln({generated:h.pcm,generatedSamples:h.samplesPerChannel,source:d,sourceSamples:Math.floor(d.length/h.audioChannels),channels:h.audioChannels,startSeconds:a,endSeconds:i,crossfadeSeconds:St(w,e.repaintStrength).wavCrossfadeSeconds,sampleRate:h.sampleRate});return this.wrapResult({...h,pcm:g},l)}async runTask(e,t,n){if(this.disposed)throw new Error("AceStepWebGpu engine is disposed");let o=Math.round(n.sourceLatents.length/64),s=e.seed??Math.floor(Math.random()*2147483647),a=e.lyrics??"[Instrumental]",i=this.ditMetas(e,o/25),u=e.language??"unknown",d=e.instruction??n.defaultInstruction,l={caption:e.prompt,lyrics:a,metas:i,language:u,frames:o,seed:s,instruction:d,taskContext:{task:t,sourceLatents:n.sourceLatents,repaintMask:n.repaintMask,chunkMaskMode:n.chunkMaskMode,hints:n.hints},...this.adapterInput(),...this.samplingOptions(e),...e.signal===void 0?{}:{signal:e.signal},...e.onProgress===void 0?{}:{onProgress:e.onProgress}},f=await Ir(this.device,this.sources,l);return this.wrapResult(f,s)}async cover(e){if(!Ye(this.capabilities,"cover"))throw new $e("cover",`Not supported on ${this.variant} checkpoint`);let t=We("cover");if(e.audioCodes!==void 0){if(e.sourceLatents!==void 0)throw new Error("Give cover either sourceLatents or audioCodes, not both");let n=await this.decodeAudioCodes(e.audioCodes,e.signal);return this.runTask(e,"cover",{sourceLatents:n,hints:n,defaultInstruction:t})}if(e.sourceLatents===void 0)throw new Error("Cover needs sourceLatents or audioCodes");return this.runTask(e,e.noFsq===!0?"cover-nofsq":"cover",{sourceLatents:e.sourceLatents,defaultInstruction:t})}async extract(e){if(!Ye(this.capabilities,"extract"))throw new $e("extract",`Requires a base model checkpoint; current model variant is ${this.variant}`);let t=We("extract",{track:e.track});return this.runTask(e,"extract",{sourceLatents:e.sourceLatents,defaultInstruction:t})}async lego(e){if(!Ye(this.capabilities,"lego"))throw new $e("lego",`Requires a base model checkpoint; current model variant is ${this.variant}`);let t=We("lego",{track:e.track}),n=Math.round(e.sourceLatents.length/64),o;return e.startSeconds!==void 0&&e.endSeconds!==void 0&&(o=kt({frames:n,startSeconds:e.startSeconds,endSeconds:e.endSeconds}).mask),this.runTask(e,"lego",{sourceLatents:e.sourceLatents,defaultInstruction:t,repaintMask:o,chunkMaskMode:e.chunkMaskMode})}async complete(e){if(!Ye(this.capabilities,"complete"))throw new $e("complete",`Requires a base model checkpoint; current model variant is ${this.variant}`);let t=We("complete",{trackClasses:e.trackClasses});return this.runTask(e,"complete",{sourceLatents:e.sourceLatents,defaultInstruction:t})}wrapResult(e,t){let n=e.samplesPerChannel/e.sampleRate;return{pcm:e.pcm,latents:e.latents,sampleRate:e.sampleRate,audioChannels:e.audioChannels,samplesPerChannel:e.samplesPerChannel,durationSeconds:n,seed:t,encodeWav:(o=16)=>Tt(e.pcm,{sampleRate:e.sampleRate,channels:e.audioChannels,bitDepth:o,isPlanar:!0}),toBlob:(o=16)=>{let s=Tt(e.pcm,{sampleRate:e.sampleRate,channels:e.audioChannels,bitDepth:o,isPlanar:!0});return new Blob([s],{type:"audio/wav"})},createAudioUrl:(o=16)=>{let s=Tt(e.pcm,{sampleRate:e.sampleRate,channels:e.audioChannels,bitDepth:o,isPlanar:!0}),a=new Blob([s],{type:"audio/wav"});return URL.createObjectURL(a)}}}async encodeAudioCodes(e,t={}){if(this.disposed)throw new Error("AceStepWebGpu engine is disposed");let n=Math.round(e.length/64),o=t.signal===void 0?{}:{signal:t.signal},s=await Me(this.sources.ace,n+8,o),a=new fe(this.device);try{return await ca(a,this.sources.ace,e,n,s,o)}finally{a.clear()}}async decodeAudioCodes(e,t){if(this.disposed)throw new Error("AceStepWebGpu engine is disposed");let n=typeof e=="string"?Qt(e):e;if(n.length===0)throw new Error("No audio codes given");let o=new fe(this.device);try{return await la(o,this.sources.ace,n,t===void 0?{}:{signal:t})}finally{o.clear()}}async encodeAudio(e,t={}){if(this.disposed)throw new Error("AceStepWebGpu engine is disposed");let n=wr(e,t),o=await Aa(this.device,this.sources.vae,{...t.signal===void 0?{}:{signal:t.signal}}),s=new fe(this.device);try{return(await Sa(s,n.pcm,n.samplesPerChannel,o.weights,o.descriptor.config,{sample:t.sample??!1,...t.seed===void 0?{}:{seed:t.seed},...t.signal===void 0?{}:{signal:t.signal}})).latents}finally{s.clear(),o.dispose()}}async repaintAudio(e){let t=wr(e.audio,{...e.sampleRate===void 0?{}:{sampleRate:e.sampleRate},...e.channels===void 0?{}:{channels:e.channels}}),n=pr(t.samplesPerChannel/48e3,e.startSeconds,e.endSeconds),o=Et(t.pcm,2,t.samplesPerChannel,Math.trunc(n.leftSeconds*48e3),Math.trunc(n.rightSeconds*48e3)),s=await this.encodeAudio(o,{sampleRate:48e3,channels:2,isPlanar:!0,...e.signal===void 0?{}:{signal:e.signal}});return this.repaint({...e,sourceLatents:s,sourcePcm:o,startSeconds:n.startSeconds,endSeconds:n.endSeconds})}dispose(){this.disposed||(this.unloadLora(),this.unloadLm(),this.disposed=!0)}};export{Rr as AceStepWebGpu,Vt as CachedModelSource,Ue as huggingFaceSource,hs as requestAceDevice};
