
import * as bindings from "@ckb-js-std/bindings";
import { HighLevel, log, HasherCkb, numToBytes } from "@ckb-js-std/core";


export function getCellsLen(source: bindings.SourceType): number {
    let i = 0;
    while (true) {
        try {
            bindings.loadInputByField(i, source, bindings.INPUT_FIELD_SINCE,);
        } catch (err: any) {
            if (err.errorCode === bindings.INDEX_OUT_OF_BOUND) {
                break
            }
            throw new Error(`getCellsLen error: ${err.message || err}`);
        }
        i++;
    }
    return i;
}