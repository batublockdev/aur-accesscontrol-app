import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import 'react-native-get-random-values';
import NameStep from "./steps/Name";
import PinCodeInput from "./steps/PinStep";
import AccountRecoveryStep from "./steps/RecoverAccount";
import SuccessStep from "./steps/SuccessStep";
import WelcomeStep from "./steps/WelcomeStep";
import WhatsAppStep from "./steps/WhatsAppStep";
import StepsIndicator from "./StepsIndicator";
let TOTAL_STEPS = 5;

export default function OnboardingScreen({ onFinish, onGuessMode }) {

    const finish = (invitado) => {
        onFinish();
    };
    const guess = (invitado) => {
        onGuessMode();
    };
    const [step, setStep] = useState(0);
    const [userData, setUserData] = useState({
        phone: "",
        pin: "",
    });

    const [firstPin, setFirstPin] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        if (step === 3) {

            // userData now has the latest value (including address from WhatsAppStep)
            if (userData?.address?.startsWith('G')) {  // optional: validate it's a real Stellar address
                console.log("Detected existing address → skipping recovery step");
                setStep(3);  // jump straight to PIN creation
            } else {
                console.log("No valid address → proceed to recovery step");
                setStep(4);  // ensure we're on the recovery step
                // do nothing → stays at step 1 → next() will move to 2 (recovery)
            }

        }
    }, [step, userData]);   // re-run when either changes

    const next = (incomingData = {}, passedOldData = {}) => {
        console.log(`next() called at step ${step}`, { incomingData, passedOldData });

        // Ignore if incomingData looks like a React event
        if (incomingData && typeof incomingData === 'object' && '_dispatchInstances' in incomingData) {
            console.warn("Received synthetic event instead of data - ignoring");
            incomingData = {}; // or return early
        }

        let merged = { ...incomingData };

        // Only merge old data if it's a real object (not event)
        if (passedOldData && typeof passedOldData === 'object' && !('_dispatchInstances' in passedOldData)) {
            merged = { ...merged, ...passedOldData };
        }

        setUserData(prev => {
            const updated = { ...prev, ...merged };
            console.log("Clean userData update:", updated); // ← this should now show clean data
            if (updated?.invitado == true) {
                guess();
            }
            return updated;
        });

        setStep(prev => prev + 1);
    };
    const errorx = () => {
        setStep(1);
    }

    return (
        <View style={styles.container}>
            <StepsIndicator
                totalSteps={TOTAL_STEPS}
                currentStep={step}
            />
            {step === 0 && <WelcomeStep onNext={next} />}
            {step === 1 && <NameStep onNext={next} />}
            {step === 2 && <WhatsAppStep onNext={next} />}
            {step === 3 && (
                <AccountRecoveryStep
                    onNext={next}
                />
            )}
            {step === 4 && (!firstPin ? (
                <PinCodeInput
                    title="Crea tu PIN"
                    onComplete={(pin) => setFirstPin(pin)}
                />
            ) : (
                <PinCodeInput
                    mode="confirm"
                    firstPin={firstPin}
                    title="Confirma tu PIN"
                    errorMessage={error}
                    clearExternalError={() => setError("")}
                    onComplete={(pin) => next({ pin })}
                />
            ))}
            {step === 5 && <SuccessStep data={userData} onFinished={finish} error={errorx} setdata={setUserData} />}

        </View>
    );
}

const styles = StyleSheet.create({

    container: {
        flex: 1,
        padding: 24,
        justifyContent: "center",
    },
});
