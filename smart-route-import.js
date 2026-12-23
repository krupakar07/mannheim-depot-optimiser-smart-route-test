/* Smart Route capture validation. Runs entirely in the browser; no network or persistent storage. */
(function(root){
  'use strict';
  const validCount=x=>Number.isSafeInteger(x)&&x>=0;
  const zip=x=>typeof x==='string'&&/^\d{5}$/.test(x);
  function validate(data){
    const fail=msg=>{throw new Error(msg)};
    if(!data||data.schemaVersion!==1||data.source!=='jd-smart-route-frontend'||data.scope!=='small-medium'||data.verifiedAgainstDisplayedTotals!==true)fail('Choose a completed Small & Medium Smart Route JSON export.');
    if(!Array.isArray(data.routes)||!Array.isArray(data.postcodes)||!data.routes.length||data.routes.length>1000||![data.totalRoutes,data.totalStops,data.totalParcels].every(validCount)||!data.totalStops)fail('Invalid or empty Smart Route totals.');
    if(typeof data.capturedAt!=='string'||!Number.isFinite(Date.parse(data.capturedAt)))fail('Missing or invalid capture timestamp.');
    const ids=new Set(),routesSeen=new Set(),byZip=new Map(),routes=[];let stops=0,parcels=0;
    for(const route of data.routes){
      if(!route||typeof route.routeCode!=='string'||!/^RT\d{8,}$/.test(route.routeCode)||routesSeen.has(route.routeCode)||!validCount(route.stopCount)||!validCount(route.parcelCount)||!Array.isArray(route.stops))fail('Invalid or duplicate route.');
      routesSeen.add(route.routeCode);let routeParcels=0;const rs=[];
      for(const row of route.stops){
        if(!row||row.routeCode!==route.routeCode||!zip(row.postcode)||!validCount(row.parcels)||typeof row.localStopId!=='string'||!row.localStopId.startsWith(route.routeCode+'-')||!/^\d+$/.test(row.localStopId.slice(route.routeCode.length+1))||ids.has(row.localStopId))fail('Invalid or duplicate stop in '+route.routeCode+'.');
        ids.add(row.localStopId);routeParcels+=row.parcels;stops++;parcels+=row.parcels;
        if(!validCount(stops)||!validCount(parcels)||stops>100000)fail('Capture exceeds supported size.');
        const p=byZip.get(row.postcode)||{postcode:row.postcode,stops:0,parcels:0};p.stops++;p.parcels+=row.parcels;byZip.set(row.postcode,p);
        rs.push({localStopId:row.localStopId,routeCode:route.routeCode,postcode:row.postcode,parcels:row.parcels});
      }
      if(rs.length!==route.stopCount||routeParcels!==route.parcelCount)fail('Route counts do not match '+route.routeCode+'.');
      routes.push({routeCode:route.routeCode,stopCount:rs.length,parcelCount:routeParcels,stops:rs});
    }
    if(routes.length!==data.totalRoutes||stops!==data.totalStops||parcels!==data.totalParcels)fail('Capture totals do not match its stop records.');
    const declared=new Set();for(const p of data.postcodes){const actual=p&&byZip.get(p.postcode);if(!actual||declared.has(p.postcode)||p.stops!==actual.stops||p.parcels!==actual.parcels)fail('Postcode totals do not match the underlying stop records.');declared.add(p.postcode);}
    if(declared.size!==byZip.size)fail('Capture is missing postcode totals.');
    return {capturedAt:data.capturedAt,totalRoutes:routes.length,totalStops:stops,totalParcels:parcels,routes,byZip:Object.fromEntries(byZip)};
  }
  function stopCount(capture,pins){return capture?pins.reduce((n,z)=>n+(capture.byZip[z]?.stops||0),0):null;}
  function differences(capture,delivery){if(!capture)return[];return [...new Set([...Object.keys(capture.byZip),...Object.keys(delivery)])].map(postcode=>({postcode,planner:delivery[postcode]||0,smartRoute:capture.byZip[postcode]?.parcels||0})).filter(p=>p.planner!==p.smartRoute).sort((a,b)=>a.postcode.localeCompare(b.postcode));}
  const api={validate,stopCount,differences};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.SmartRouteImport=api;
})(globalThis);
