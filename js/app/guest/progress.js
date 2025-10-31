export const progress = (() => {

    /**
     * @type {HTMLElement|null}
     */
    let info = null;

    /**
     * @type {HTMLElement|null}
     */
    let bar = null;

    let total = 0;
    let loaded = 0;
    let valid = true;

    /**
     * @returns {void}
     */
    const add = () => {
        total += 1;
    };

    /**
     * @returns {string}
     */
    const showInformation = () => {
        return `(${loaded}/${total}) [${parseInt((loaded / total) * 100).toFixed(0)}%]`;
    };

    /**
     * @param {string} type
     * @returns {void}
     */
    const complete = (type) => {
        if (!valid) {
            return;
        }

        loaded += 1;
        if (info) {
            info.innerText = `Loading ${type} complete ${showInformation()}`;
        }
        if (bar) {
            bar.style.width = Math.min((loaded / total) * 100, 100).toString() + '%';
        }

        if (loaded === total) {
            document.dispatchEvent(new Event('progress.done'));
        }
    };

    /**
     * @param {string} type
     * @returns {void}
     */
    const invalid = (type) => {
        valid = false;
        if (bar) {
            bar.style.backgroundColor = 'red';
        }
        if (info) {
            info.innerText = `Error loading ${type} ${showInformation()}`;
        }
        document.dispatchEvent(new Event('progress.done'));
    };

    /**
     * @returns {void}
     */
    const init = () => {
        info = document.getElementById('progress-info');
        bar = document.getElementById('progress-bar');

        if (!info || !bar) {
            // Jika elemen loader tidak ada, langsung lanjutkan aplikasi
            valid = false;
            queueMicrotask(() => document.dispatchEvent(new Event('progress.done')));
            return;
        }

        info.style.display = 'block';
    };

    return {
        init,
        add,
        invalid,
        complete,
    };
})();