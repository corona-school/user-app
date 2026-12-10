import { RefObject, useCallback, useEffect, useLayoutEffect, useState } from 'react';

const getHashEntriesWithout = (scrollGroup: string) =>
    window.location.hash
        .slice(1)
        .split('/')
        .filter((it) => it && !it.startsWith(scrollGroup));

const setHashEntries = (entries: string[]) => {
    window.history.replaceState(window.history.state, '', entries.length ? '#' + entries.join('/') : window.location.pathname + window.location.search);
};

/**
 * `restore` is called on mount with the id remembered in the URL hash for the scrollGroup.
 * If it returns true, the id was consumed and gets removed from the hash, so it is only restored once
 * (e.g. a list item that is mounted again after filtering doesn't scroll into view again)
 */
export function useRestoration({ restore, scrollGroup }: { restore: (id: string) => boolean | void; scrollGroup: string }) {
    useLayoutEffect(() => {
        if (window.location.hash.includes(scrollGroup)) {
            const id = window.location.hash
                .slice(1)
                .split('/')
                .find((it) => it.startsWith(scrollGroup))
                ?.split('-')
                .pop();
            const consumed = restore(id!);
            if (consumed) setHashEntries(getHashEntriesWithout(scrollGroup));
        }
    }, [scrollGroup, restore]);

    const remember = useCallback(
        function (id: string) {
            const scrollPositions = getHashEntriesWithout(scrollGroup);
            scrollPositions.push(scrollGroup + '-' + id);
            setHashEntries(scrollPositions);
        },
        [scrollGroup]
    );

    return remember;
}

export function useScrollRestoration({ ref, scrollGroup, scrollId }: { ref: RefObject<HTMLElement | undefined>; scrollGroup: string; scrollId: string }) {
    const remember = useRestoration({
        scrollGroup,
        restore: useCallback(
            (id) => {
                if (id !== scrollId) return false;
                ref.current?.scrollIntoView({
                    behavior: 'smooth',
                    block: 'center',
                    inline: 'center',
                });
                return true;
            },
            [ref, scrollId]
        ),
    });

    return useCallback(() => remember(scrollId), [remember, scrollId]);
}

export function useRestoredNumberState(initial: number, scrollGroup: string) {
    const [value, _setValue] = useState(initial);

    const remember = useRestoration({
        scrollGroup,
        restore: (id) => _setValue(parseInt(id, 10)),
    });

    const setValue = useCallback(
        (it: number) => {
            remember('' + it);
            _setValue(it);
        },
        [remember, _setValue]
    );

    return [value, setValue] as const;
}

// On component mount, scroll #root (the element defined in index.html that scrolls) to the top
// This overrides the browser behaviour of restoring the scroll position while navigating between pages.
export function useScrollToTop() {
    useEffect(() => {
        const el = document.getElementById('root')!;
        el.scrollTo(0, 0);
    }, []);
}
