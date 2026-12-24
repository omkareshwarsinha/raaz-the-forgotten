  if(P.hidden&&!P.seenHide&&d<6&&gh.state!=='kill'){P.hideWarn=(P.hideWarn||0)+dt;
    if(P.hideWarn>1.4&&!P.hideWarned){P.hideWarned=true;msg('Wo bahut paas hai… yahan mat ruko!',2);sfx.heart(.55)}
    if(P.hideWarn>3.2){P.seenHide=true}}
  else{P.hideWarn=0;P.hideWarned=false}
