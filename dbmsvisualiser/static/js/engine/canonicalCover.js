import { closure } from "./closure.js";

/*
 FD format:
 {
   left: Set(['A','B']),
   right: Set(['C'])
 }
*/

export function canonicalCover(fds) {
    // Split RHS
    let fdSet = [];

    for (let fd of fds) {
        for (let attr of fd.right) {
            fdSet.push({
                left: new Set(fd.left),
                right: new Set([attr])
            });
        }
    }

    // Remove extraneous attributes from LHS
    for (let fd of fdSet) {
        for (let attr of Array.from(fd.left)) {
            const tempLeft = new Set(fd.left);
            tempLeft.delete(attr);

            const tempFDs = fdSet.filter(f => f !== fd);
            const cl = closure(tempLeft, tempFDs);
            if (cl.has([...fd.right][0])) {
                fd.left.delete(attr);
            }
        }
    }

    // Remove redundant FDs one at a time so duplicate dependencies do not
    // remove each other from the cover.
    for (let index = fdSet.length - 1; index >= 0; index--) {
        const fd = fdSet[index];
        const tempFDs = fdSet.filter((_, currentIndex) => currentIndex !== index);
        const cl = closure(fd.left, tempFDs);
        if (cl.has([...fd.right][0])) {
            fdSet.splice(index, 1);
        }
    }

    return fdSet;
}
