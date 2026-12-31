import React from 'react';

interface Props {
    variant?: 'left' | 'right' | 'hero';
    className?: string;
}

const BoxFaces = ({ prefix, half }: { prefix: string; half: number }) => (
    <>
        <span className={`${prefix}__face`} style={{ transform: `translateZ(${half}px)` }} />
        <span className={`${prefix}__face`} style={{ transform: `rotateY(180deg) translateZ(${half}px)` }} />
        <span className={`${prefix}__face`} style={{ transform: `rotateY(90deg) translateZ(${half}px)` }} />
        <span className={`${prefix}__face`} style={{ transform: `rotateY(-90deg) translateZ(${half}px)` }} />
        <span className={`${prefix}__face`} style={{ transform: `rotateX(90deg) translateZ(${half}px)` }} />
        <span className={`${prefix}__face`} style={{ transform: `rotateX(-90deg) translateZ(${half}px)` }} />
    </>
);

/**
 * Decorative CSS 3D scene. Each theme preset displays its own distinct 3D object,
 * controlled through `html[data-theme]` selectors in public/css/aeth-3d.css.
 */
const Theme3DScene = ({ variant = 'left', className }: Props) => (
    <div className={`aeth-3d aeth-3d--${variant}${className ? ` ${className}` : ''}`} aria-hidden={true}>
        {/* White: frosted glass cube */}
        <div className="aeth-3d__shape aeth-3d__shape--light">
            <div className="a3d-cube">
                <BoxFaces prefix={'a3d-cube'} half={60} />
            </div>
        </div>

        {/* Dark: gyroscope rings */}
        <div className="aeth-3d__shape aeth-3d__shape--dark">
            <div className="a3d-gyro">
                <span className="a3d-gyro__ring a3d-gyro__ring--a" />
                <span className="a3d-gyro__ring a3d-gyro__ring--b" />
                <span className="a3d-gyro__ring a3d-gyro__ring--c" />
                <span className="a3d-gyro__core" />
            </div>
        </div>

        {/* Purple: crystal prism */}
        <div className="aeth-3d__shape aeth-3d__shape--purple">
            <div className="a3d-prism">
                <span className="a3d-prism__slice a3d-prism__slice--1" />
                <span className="a3d-prism__slice a3d-prism__slice--2" />
                <span className="a3d-prism__slice a3d-prism__slice--3" />
                <span className="a3d-prism__slice a3d-prism__slice--4" />
                <span className="a3d-prism__slice a3d-prism__slice--5" />
            </div>
        </div>

        {/* Yellow: solar pyramid */}
        <div className="aeth-3d__shape aeth-3d__shape--yellow">
            <div className="a3d-pyramid">
                <span className="a3d-pyramid__face a3d-pyramid__face--1" />
                <span className="a3d-pyramid__face a3d-pyramid__face--2" />
                <span className="a3d-pyramid__face a3d-pyramid__face--3" />
                <span className="a3d-pyramid__face a3d-pyramid__face--4" />
                <span className="a3d-pyramid__base" />
            </div>
        </div>

        {/* Emerald: hexagonal prism */}
        <div className="aeth-3d__shape aeth-3d__shape--emerald">
            <div className="a3d-hex">
                <span className="a3d-hex__face a3d-hex__face--1" />
                <span className="a3d-hex__face a3d-hex__face--2" />
                <span className="a3d-hex__face a3d-hex__face--3" />
                <span className="a3d-hex__face a3d-hex__face--4" />
                <span className="a3d-hex__face a3d-hex__face--5" />
                <span className="a3d-hex__face a3d-hex__face--6" />
                <span className="a3d-hex__cap a3d-hex__cap--top" />
                <span className="a3d-hex__cap a3d-hex__cap--bottom" />
            </div>
        </div>

        {/* Rose: layered bloom */}
        <div className="aeth-3d__shape aeth-3d__shape--rose">
            <div className="a3d-bloom">
                <div className="a3d-bloom__ring a3d-bloom__ring--outer">
                    <i />
                    <i />
                    <i />
                    <i />
                    <i />
                    <i />
                </div>
                <div className="a3d-bloom__ring a3d-bloom__ring--inner">
                    <i />
                    <i />
                    <i />
                    <i />
                    <i />
                </div>
                <b className="a3d-bloom__core" />
            </div>
        </div>

        {/* Ocean: latitude globe */}
        <div className="aeth-3d__shape aeth-3d__shape--ocean">
            <div className="a3d-globe">
                <span className="a3d-globe__ring a3d-globe__ring--1" />
                <span className="a3d-globe__ring a3d-globe__ring--2" />
                <span className="a3d-globe__ring a3d-globe__ring--3" />
                <span className="a3d-globe__ring a3d-globe__ring--4" />
                <span className="a3d-globe__ring a3d-globe__ring--5" />
                <span className="a3d-globe__meridian a3d-globe__meridian--1" />
                <span className="a3d-globe__meridian a3d-globe__meridian--2" />
                <span className="a3d-globe__core" />
            </div>
        </div>

        {/* Crimson: crossed flame shards */}
        <div className="aeth-3d__shape aeth-3d__shape--crimson">
            <div className="a3d-flame">
                <span className="a3d-flame__shard a3d-flame__shard--1" />
                <span className="a3d-flame__shard a3d-flame__shard--2" />
                <span className="a3d-flame__shard a3d-flame__shard--3" />
                <span className="a3d-flame__shard a3d-flame__shard--4" />
                <span className="a3d-flame__core" />
            </div>
        </div>

        {/* Midnight: planet with orbiting rings */}
        <div className="aeth-3d__shape aeth-3d__shape--midnight">
            <div className="a3d-orbit">
                <div className="a3d-orbit__tilt a3d-orbit__tilt--a">
                    <span className="a3d-orbit__ring">
                        <i />
                    </span>
                </div>
                <div className="a3d-orbit__tilt a3d-orbit__tilt--b">
                    <span className="a3d-orbit__ring">
                        <i />
                    </span>
                </div>
                <span className="a3d-orbit__planet" />
            </div>
        </div>

        {/* Graphite: stacked monolith blocks */}
        <div className="aeth-3d__shape aeth-3d__shape--graphite">
            <div className="a3d-monolith">
                <div className="a3d-monolith__cube a3d-monolith__cube--top">
                    <BoxFaces prefix={'a3d-monolith'} half={31} />
                </div>
                <div className="a3d-monolith__cube a3d-monolith__cube--mid">
                    <BoxFaces prefix={'a3d-monolith'} half={31} />
                </div>
                <div className="a3d-monolith__cube a3d-monolith__cube--bottom">
                    <BoxFaces prefix={'a3d-monolith'} half={31} />
                </div>
            </div>
        </div>
    </div>
);

export default Theme3DScene;
