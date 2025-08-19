export interface EnvironmentState {
    isMacOS: boolean;
    isWindowsDesktop: boolean;

    isIOS: boolean;
    isAndroid: boolean;
    isMobile: boolean;
    isSingleColumnLayout: boolean;
}

const builder: () => EnvironmentState = function() {
    const platform = navigator.platform.toLowerCase();
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

    return {
        isMacOS: platform.includes("mac"),
        isWindowsDesktop: /Windows NT/i.test(navigator.userAgent) || platform.includes("win"),
    
        isIOS: /iPhone|iPad|iPod/i.test(navigator.userAgent),
        isAndroid: /Android/i.test(navigator.userAgent),
        isMobile,
        isSingleColumnLayout: isMobile || window.matchMedia("screen and (max-width: 900px)").matches
    }
}

const ENV = {
    current: builder(),
    get() {
        return this.current;
    }
}

window.onresize = () => {
    ENV.current = builder();
}

export default ENV;