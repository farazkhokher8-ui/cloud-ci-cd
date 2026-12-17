import {validateRelease} from './release.js';
const $=id=>document.getElementById(id);
const repo='farazkhokher8-ui/cloud-ci-cd';
const actions='https://github.com/'+repo+'/actions';
const labels={success:'Passed',failure:'Failed',in_progress:'Running',queued:'Queued',cancelled:'Cancelled'};
function mark(el,value,tone=''){el.textContent=value;el.className=tone}
function status(el,r){
 const state=r.conclusion||r.status;
 mark(el,labels[state]||state,state==='success'?'ok':state==='failure'?'bad':'');
}
async function json(url){
 const response=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(10000)});
 if(!response.ok)throw Error(response.status);
 return response.json();
}
async function refresh(){
 if($('refresh').disabled)return;
 $('refresh').disabled=true;
 $('sync').textContent='Checking the latest push…';
 const [build,history]=await Promise.allSettled([
 json('/release.json').then(validateRelease),
 json('https://api.github.com/repos/'+repo+'/actions/workflows/ci.yml/runs?branch=main&event=push&per_page=5')
 ]);
 const release=build.value;
 const runs=history.value?.workflow_runs||[];
 const latest=runs[0];
 $('runs').replaceChildren();
 $('actions').href=actions;
 if(latest){
 mark($('source'),latest.head_sha.slice(0,12),'ok');
 $('message').textContent=latest.head_commit?.message.split('\n')[0]||'Push to main';
 status($('ci'),latest);
 $('actions').href=actions+'/runs/'+latest.id;
 for(const r of runs){
 const row=document.createElement('div');row.className='run';
 const [link,title,time,badge]=['a','span','time','b'].map(tag=>document.createElement(tag));
 link.href=actions+'/runs/'+r.id;link.textContent='#'+r.run_number+' ↗';
 title.textContent=r.head_commit?.message.split('\n')[0]||r.head_sha.slice(0,12);
 time.textContent=new Date(r.created_at).toLocaleString();
 status(badge,r);row.append(link,title,time,badge);$('runs').append(row);
 }
 }else{
 mark($('source'),'Latest push unknown');$('message').textContent='';
 mark($('ci'),'Status unavailable');
 $('runs').textContent='No run data available. Open All runs to check GitHub directly.';
 }
 mark($('cd'),release?release.environment+' · '+release.revision:'Build data unavailable',release?'ok':'bad');
 $('built').textContent=release?'Built '+new Date(release.builtAt).toLocaleString():'';
 const info=latest&&release?(latest.head_sha.startsWith(release.revision)?'Deployment matches latest push':'Deployed revision differs from latest push'):'Partial data available';
 $('sync').textContent=info+' · Checked '+new Date().toLocaleTimeString();
 $('refresh').disabled=false;
}
$('refresh').onclick=refresh;
refresh();
setInterval(()=>{if(!document.hidden)refresh()},90000);
