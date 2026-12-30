import { expect,it } from "vitest";
import { mapPhotoDraft,canApplyPhotoReading,photoInputSchema,mergeReadPicks } from "@/lib/scrim-photo";
const photo = {
 blue:{picks:["Gwen","Lee Sin",null,'Kai"Sa',"Lulu"],bans:["Yone"],nicks:["FPP Caser10","FPP Nova",null]},
 red:{picks:["Garen","Vi","Ahri","Jinx","Thresh"],bans:["Ksante"],nicks:["Enemy One","Enemy Two"]},
 warnings:[],
};
it("keeps only FPP's chosen blue-side nicknames",()=>{
 const result=mapPhotoDraft(photo,"Azul");
 expect(result.nicks).toEqual(["FPP Caser10","FPP Nova"]);
 expect(result.ourPicks).toEqual(["Gwen","Lee Sin","","Kaisa","Lulu"]);
 expect(result.enemyBans).toEqual(["Ksante"]);
});
it("uses red as FPP when red is selected, without retaining blue nicknames",()=>{
 const result=mapPhotoDraft(photo,"Vermelho");
 expect(result.nicks).toEqual(["Enemy One","Enemy Two"]);
 expect(result.ourPicks).toEqual(["Garen","Vi","Ahri","Jinx","Thresh"]);
 expect(result.ourBans).toEqual(["Ksante"]);
});
it("leaves unknown picks in their original slot and never shifts lanes",()=>{
 const result=mapPhotoDraft({...photo,blue:{...photo.blue,picks:["inventado",null,"Ahri",null,"Lulu"]}},"Azul");
 expect(result.ourPicks).toEqual(["","","Ahri","","Lulu"]);
 expect(result.warnings).toHaveLength(1);
});
it("discards readings if the side or form changed during inference",()=>{
 expect(canApplyPhotoReading({side:"Azul",revision:1},{side:"Azul",revision:1})).toBe(true);
 expect(canApplyPhotoReading({side:"Azul",revision:1},{side:"Vermelho",revision:1})).toBe(false);
 expect(canApplyPhotoReading({side:"Azul",revision:1},{side:"Azul",revision:2})).toBe(false);
});
it("requires a valid image and a selected team side",()=>{
 expect(photoInputSchema.safeParse({image:"data:image/png;base64,YQ==",side:"Azul"}).success).toBe(true);
 expect(photoInputSchema.safeParse({image:"https://example.org/file",side:"Azul"}).success).toBe(false);
 expect(photoInputSchema.safeParse({image:"data:image/png;base64,YQ=="}).success).toBe(false);
});
it("does not allow more than five players to be saved from one side",()=>{
 expect(()=>mapPhotoDraft({...photo,blue:{...photo.blue,nicks:Array(6).fill("FPP")}},"Azul")).toThrow();
});
it("maps KDA only from the selected FPP side and keeps unknown numbers null", () => {
 const value = { ...photo, blue: { ...photo.blue, kda: [{ kills: 8, deaths: 4, assists: 12 }, null] }, red: { ...photo.red, kda: [{ kills: 99, deaths: 99, assists: 99 }] } };
 expect(mapPhotoDraft(value,"Azul").playerStats).toEqual([{ nick: "FPP Caser10", kills: 8, deaths: 4, assists: 12 }, { nick: "FPP Nova", kills: null, deaths: null, assists: null }, { nick: "", kills: null, deaths: null, assists: null }]);
 expect(mapPhotoDraft(value,"Vermelho").playerStats[0]).toEqual({ nick: "Enemy One", kills: 99, deaths: 99, assists: 99 });
});
it("does not erase manually entered picks when a reading is uncertain", () => {
 expect(mergeReadPicks(["Gwen","Vi","Ahri","Jinx","Lulu"], ["","Lee Sin","","Kaisa",""])).toEqual(["Gwen","Lee Sin","Ahri","Kaisa","Lulu"]);
});
it("never shifts a player's KDA into a previous unknown nickname slot", () => {
 const value = { ...photo, blue: { ...photo.blue, nicks: [null,"FPP Caser10"], kda: [null,{ kills: 8, deaths: 4, assists: 12 }] } };
 expect(mapPhotoDraft(value,"Azul").playerStats).toEqual([{ nick: "", kills: null, deaths: null, assists: null },{ nick: "FPP Caser10", kills: 8, deaths: 4, assists: 12 }]);
});
