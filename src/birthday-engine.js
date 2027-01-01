// Production-only recipient and atomic one-time birthday grant.
export const BIRTHDAY_ITEMS=['Пшеница','Морковь','Картофель','Редис','Капуста'];
export const BIRTHDAY_DATE=Date.parse('2027-01-19T00:00:00+04:00');
export const BIRTHDAY_END=Date.parse('2027-01-20T00:00:00+04:00');
export const BIRTHDAY_NICK='arrrrrrrrimchik';
export const isBirthdayRecipient=nickname=>String(nickname||'').toLowerCase()===BIRTHDAY_NICK;
export const birthdayEligible=(nickname,now)=>isBirthdayRecipient(nickname)&&now>=BIRTHDAY_DATE&&now<BIRTHDAY_END;
export function grantBirthday(farm, now){
 if(farm.birthday2027?.claimed)return false;
 farm.stock??={};
 for(const item of BIRTHDAY_ITEMS)farm.stock[item]=(Number(farm.stock[item])||0)+100;
 farm.coins=(Number(farm.coins)||0)+10000;
 farm.birthday2027={claimed:true,claimedAt:now};
 return true;
}
export function preserveBirthday(game,previous){
 if(previous.farm.birthday2027?.claimed)game.farm.birthday2027=previous.farm.birthday2027;
 else {delete game.farm.birthday2027;if(game.farm.hangar2)delete game.farm.hangar2.birthdayCamo;}
 return game.farm.birthday2027||null;
}
