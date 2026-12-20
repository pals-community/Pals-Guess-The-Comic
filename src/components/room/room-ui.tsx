import { ultraStyles } from "ultra-light-js";
import type { CoverSubscriber } from "../cover-view/cover-view";

export const roomStyles = ultraStyles(`
  .screen {
    display: flex;
    flex-direction: column;
    gap: 14px;
    width: 100%;
  }
  .panel {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 14px;
    box-sizing: border-box;
    background: rgba(0, 0, 0, 0.3);
    border: 1px solid rgba(255, 255, 255, 0.25);
    border-radius: var(--radius);
    box-shadow: inset 0 1px 8px rgba(0, 0, 0, 0.4);
    color: #fff;
  }
  .heading {
    margin: 0;
    font-family: var(--display-face);
    font-size: 1.2rem;
    letter-spacing: .06em;
    text-transform: uppercase;
  }
  .input {
    width: 100%;
    box-sizing: border-box;
    height: 46px;
    padding: 0 14px;
    font-size: 1.05rem;
    color: var(--ff-navy);
    background: var(--ff-panel-blue);
    border: 2px solid transparent;
    border-radius: var(--radius);
  }
  .codeInput {
    text-transform: uppercase;
    letter-spacing: .3em;
    text-align: center;
  }
  .row {
    display: flex;
    gap: 8px;
    align-items: center;
  }
  .grow {
    flex: 1;
    min-width: 0;
  }
  .note {
    margin: 0;
    text-align: center;
    color: #fff;
    font-size: .95rem;
  }
  .error {
    margin: 0;
    min-height: 1.2em;
    text-align: center;
    color: var(--ff-red-hi);
  }
  .code {
    margin: 0;
    text-align: center;
    font-family: var(--display-face);
    font-size: 2.8rem;
    letter-spacing: .3em;
    color: var(--ff-gold);
  }
  .choice {
    flex: 1;
    height: 46px;
    font-family: var(--display-face);
    font-size: 1.1rem;
    color: var(--ff-navy);
    background: var(--ff-panel-blue);
    border: 1px solid #000;
    border-radius: var(--radius);
  }
  .choiceOn {
    color: #fff;
    background: var(--ff-gradient-dark);
  }
  .list {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin: 0;
    padding: 0;
  }
  .item {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 38px;
    padding: 4px 12px;
    list-style: none;
    font-family: var(--display-face);
    font-size: 1.1rem;
    color: #fff;
    background: rgba(0, 0, 0, 0.3);
    border: 1px solid rgba(255, 255, 255, 0.25);
    border-radius: 6px;
  }
  .itemMe {
    border-color: var(--ff-gold);
  }
  .itemGone {
    opacity: .7;
  }
  .itemFirst {
    color: var(--ff-gold);
    background: rgba(255, 215, 0, 0.12);
    border-color: var(--ff-gold);
  }
  .name {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .tag {
    font-size: .7rem;
    padding: 2px 6px;
    border-radius: 4px;
    background: rgba(255, 255, 255, 0.2);
  }
  .score {
    font-weight: 700;
  }
  .gain {
    flex: 1;
    text-align: center;
    color: var(--ff-gold);
    font-weight: 700;
  }
  .feedText {
    text-transform: none;
    font-family: inherit;
    font-size: .95rem;
  }
  .overlay {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 12px;
    text-align: center;
    color: #fff;
    background: var(--ff-navy);
    font-family: var(--display-face);
    font-size: 1.2rem;
  }
  .timer {
    height: 8px;
    background: rgba(255, 255, 255, 0.2);
    border-radius: 4px;
    overflow: hidden;
  }
  .timerFill {
    height: 100%;
    background: var(--ff-gold);
    transform-origin: left;
  }
  .status {
    display: flex;
    justify-content: space-between;
    font-family: var(--display-face);
    font-size: 1.1rem;
    color: #fff;
  }
  .success {
    color: var(--ff-green-hi);
  }
  .banner {
    margin: 0;
    padding: 10px 12px;
    text-align: center;
    font-family: var(--display-face);
    font-size: 1.1rem;
    letter-spacing: .04em;
    color: var(--ff-gold);
    background: rgba(255, 215, 0, 0.12);
    border: 1px solid var(--ff-gold);
    border-radius: var(--radius);
  }
  .hints {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
    margin: 0;
  }
  .hint {
    margin: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    padding: 8px 10px;
    text-align: center;
    overflow-wrap: anywhere;
    color: #fff;
    background: var(--ff-deep-blue);
    border: 2px solid var(--ff-gold);
    border-radius: var(--radius);
  }
  .hintLabel {
    font-size: .95rem;
    color: var(--ff-gold);
  }
  .hintValue {
    margin: 0;
    font-size: 1.4rem;
  }
  .chat {
    display: flex;
    flex-direction: column;
    gap: 10px;
    height: min(calc(100vh - 220px), 560px);
    min-height: 320px;
    padding: 10px;
    box-sizing: border-box;
    background: rgba(0, 0, 0, 0.3);
    border: 1px solid rgba(255, 255, 255, 0.25);
    border-radius: var(--radius);
    box-shadow: inset 0 1px 8px rgba(0, 0, 0, 0.4);
    color: #fff;
  }
  .chatLog {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    justify-content: safe flex-end;
    gap: 8px;
    margin: 0;
    padding: 4px;
    overflow-y: auto;
    scrollbar-width: thin;
    scrollbar-color: var(--ff-gold) rgba(0, 0, 0, 0.3);
    list-style: none;
  }
  .msg {
    display: flex;
    flex-direction: column;
    gap: 3px;
    align-self: flex-start;
    max-width: 100%;
    padding: 8px 12px;
    background: rgba(255, 255, 255, 0.14);
    border-radius: 12px;
    overflow-wrap: anywhere;
  }
  .msgMe {
    align-self: flex-end;
    background: rgba(255, 215, 0, 0.22);
  }
  .msgAuthor {
    font-size: .9rem;
    font-weight: 600;
    color: var(--ff-gold);
  }
  .msgText {
    font-size: 1.2rem;
  }
  .msgMasked {
    font-size: 1rem;
    color: rgba(255, 255, 255, 0.85);
  }
  .empty {
    align-self: center;
    margin: auto;
    list-style: none;
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
  }
  .chip {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 2px 6px;
    font-size: .8rem;
    border-radius: 4px;
    white-space: nowrap;
  }
  .chipOk {
    background: #1d6b30;
  }
  .chipBad {
    background: #9c1f1f;
  }
`);

export type Sub = CoverSubscriber;

export const Panel = ({ title, children }: { title: string | Node; children: Node | Node[] }) => {
  return (
    <section className={roomStyles.panel}>
      {typeof title === "string" ? <h2 className={roomStyles.heading}>{title}</h2> : title}
      {children}
    </section>
  );
};
