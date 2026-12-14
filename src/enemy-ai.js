const ROLES=Object.freeze({
  patroller:Object.freeze({id:'patroller',perceptionRange:520,memoryRange:690,reactionTime:.24,attackRange:0}),
  pursuer:Object.freeze({id:'pursuer',perceptionRange:610,memoryRange:780,reactionTime:.16,attackRange:150}),
  shooter:Object.freeze({id:'shooter',perceptionRange:760,memoryRange:900,reactionTime:.2,attackRange:740}),
  flanker:Object.freeze({id:'flanker',perceptionRange:650,memoryRange:800,reactionTime:.14,attackRange:260,flankOffset:280,flankSwitchInterval:1.05}),
  defender:Object.freeze({id:'defender',perceptionRange:560,memoryRange:720,reactionTime:.28,attackRange:360,guardRadius:320}),
  flyer:Object.freeze({id:'flyer',perceptionRange:700,memoryRange:850,reactionTime:.12,attackRange:230})
});
export const ENEMY_ARCHETYPES=Object.freeze({
  ...ROLES,
  crawler:ROLES.patroller,stalker:ROLES.pursuer,spitter:ROLES.shooter,turret:ROLES.shooter,
  skitter:ROLES.flanker,burster:ROLES.flanker,burrower:ROLES.pursuer,
  brute:ROLES.defender,sentinel:ROLES.defender,
  drone:ROLES.flyer,moth:ROLES.flyer,lantern:ROLES.flyer,warden:ROLES.defender
});
export const ENEMY_STATES=Object.freeze(['patrol','suspicion','pursuit','attack','reposition','retreat','return','stunned']);
