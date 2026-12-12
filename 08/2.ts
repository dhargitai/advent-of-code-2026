import { getArg, readLines } from "lib";
import { lengthAtStep, reverse, stepsToExceed } from "./08.lib";

export async function solveSecond(
  lines: AsyncIterable<string> | Iterable<string>,
): Promise<string> {
  let seed = ''
  let passwordStart = 100000000000000
  let passwordLength = 0
  for await (const line of lines) {
    if (line.includes('Seed: ')) seed = line.split('Seed: ')[1]!
    if (line.includes('Password start: ')) passwordStart += Number(line.split('Password start: ')[1]!)
    if (line.includes('Password length: ')) passwordLength = Number(line.split('Password length: ')[1]!)
  }

  let pass = seed
  let i = 0
  const stepsNeeded = stepsToExceed(seed.length, passwordStart + passwordLength)
  const lengthNeeded = 2 * stepsNeeded - 1

  while (pass.length < lengthNeeded) {
    pass += reverse(pass.substring(i, i + (i + 1)))
    i++
  }

  const passContainingStringStartPosition = lengthAtStep(seed.length, stepsNeeded - 2) + 1
  const lastStepIndex = stepsNeeded - 1
  const stepBeforeLastIndex = lastStepIndex - 1
  let passContainingString = reverse(pass.substring(stepBeforeLastIndex, stepBeforeLastIndex + (stepBeforeLastIndex + 1)))
  passContainingString += reverse(pass.substring(lastStepIndex, lastStepIndex + (lastStepIndex + 1)))

  return passContainingString.substring(passwordStart - passContainingStringStartPosition, passwordStart - passContainingStringStartPosition + passwordLength);
}

if (import.meta.main) {
  const currentDay = import.meta.dir.split("/").pop();
  const inputFile = getArg("input", `${currentDay}/input.txt`);
  console.log("solution:", await solveSecond(readLines(inputFile)));
}


/* 

Step 1:
abcde
^    v
abcdea

  abcdea
––––––––
length: 5 + (1 x (1 + 1)) / 2 = 6

Step 2:
abcdea
 ^^   vv
abcdeacb

abcdeacb
––––––––
length: 5 + (2 x (2 + 1)) / 2 = 8

Step 3:
abcdeacb      // ez a végétől -6, talán 
  ^^^   vvv
abcdeacbedc

deacbedc
––––––––
length: 5 + (3 x (3 + 1)) / 2 = 11

Step 4:
abcdeacbedc   // ez a végétől -8, talán 
   ^^^^    vvvv
abcdeacbedccaed
––––––––
length: 5 + (4 x (4 + 1)) / 2 = 15

Step 5:
abcdeacbedccaed   // ez a végétől -11, talán 
    ^^^^^      vvvvv
abcdeacbedccaedebcae
––––––––
length: 5 + (5 x (5 + 1)) / 2 = 20

Step 6:
abcdeacbedccaedebcae   // ez a végétől -15, talán 
     ^^^^^^         vvvvvv
abcdeacbedccaedebcaecdebca
––––––––
length: 5 + (6 x (6 + 1)) / 2 = 26

Step 7:
abcdeacbedccaedebcaecdebca
      ^^^^^^^             vvvvvvv
abcdeacbedccaedebcaecdebcaaccdebc
––––––––
length: 5 + (7 x (7 + 1)) / 2 = 33

Step 8:
abcdeacbedccaedebcaecdebcaaccdebc
       ^^^^^^^^                  vvvvvvvv
abcdeacbedccaedebcaecdebcaaccdebcdeaccdeb

Step 9:
abcdeacbedccaedebcaecdebcaaccdebcdeaccdeb
        ^^^^^^^^^                        vvvvvvvvv
abcdeacbedccaedebcaecdebcaaccdebcdeaccdebbedeaccde

Step 10:
abcdeacbedccaedebcaecdebcaaccdebcdeaccdebbedeaccde
         ^^^^^^^^^^                               vvvvvvvvvv
abcdeacbedccaedebcaecdebcaaccdebcdeaccdebbedeaccdeacbedeaccd

Step 11:
abcdeacbedccaedebcaecdebcaaccdebcdeaccdebbedeaccdeacbedeaccd
          ^^^^^^^^^^^                                       vvvvvvvvvvv
abcdeacbedccaedebcaecdebcaaccdebcdeaccdebbedeaccdeacbedeaccdceacbedeacc



///

megvan...


Step 10:
abcdeacbedccaedebcaecdebcaaccdebcdeaccdebbedeaccde
         ^^^^^^^^^^                               vvvvvvvvvv
abcdeacbedccaedebcaecdebcaaccdebcdeaccdebbedeaccdeacbedeaccd

Step 11:
abcdeacbedccaedebcaecdebcaaccdebcdeaccdebbedeaccdeacbedeaccd
          ^^^^^^^^^^^                                       vvvvvvvvvvv
abcdeacbedccaedebcaecdebcaaccdebcdeaccdebbedeaccdeacbedeaccdceacbedeacc
                                                           ↑↑↑↑↑↑↑↑



length: 5 + (7 x (7 + 1)) / 2 = 33


melyik lépésben leszünk több hossz:
Math.floor((Math.sqrt(1 + 8 * (targetLength - seedLength)) - 1) / 2) + 1

fenti példánkban: 11

tudjuk, hogy az a lépés ilyen hosszú:
seedLength + (N x (N + 1)) / 2
5 + (11 x (11 + 1)) / 2 = 71

tudjuk, hogy ebben a lépésben 11-et adtunk hozzá, előzőben pedig 10-et
tehát a biztos az, ha ezek összegét nézzük, 21 hosszt

ha számolgatjuk az elejétől, és meghaladjuk ezt a hosszt, akkor megállunk

tudjuk, hogy az n-1. lépésben az n-1. pozíciótól számolt n-1 darab karakter kell megfordítva:
    reverse("dccaedebca") = "acbedeaccd"
    
    és hogy ez a teljes végigszámolt sztringnek az előző lépés hossza +1 -edik pozícióján kezdődne:
    seedLength + (N x (N + 1)) / 2
    9. lépésre: 5 + (9 x (9 + 1)) / 2 = 50, tehát az 51. pozíció

és még utolsó lépésként az n. pozíciótól n darab karakter megfordítva:
    "acbedeaccd" + reverse("ccaedebcaec") = "acbedeaccdceacbedeacc"

*/