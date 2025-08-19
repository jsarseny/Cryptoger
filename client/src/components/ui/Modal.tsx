import ReactDOM from "react-dom";
import React, { useRef, useEffect } from "react";

import useClickAway from "../../hooks/useClickAway";
import useHistoryBack from "../../hooks/useHistory";
import createClassName from "../../utils/createClassName";
import keyboardListeners from "../../utils/keyboardListeners";

import { ApiUser } from "../../api/types";
import { debounce } from "../../utils/schedulers";

import Avatar from "../common/Avatar";
import Button, { IButton } from "./Button";

import "./Modal.scss";

type ModalAction = IButton & {
    isClosing?: boolean;
}

export type ModalWindow = {
    title?: string;
    avatar?: ApiUser;
    subtitle?: string | JSX.Element | HTMLElement;
    onClose?: () => void;
    actions?: ModalAction[];
    isOpen?: boolean;
    className?: string;
    canInstantClose?: boolean;
};

const Modal: React.FC<ModalWindow> = function({
    title,
    avatar,
    subtitle,
    actions = [{ children: "Confirm", isClosing: true }],
    isOpen = true,
    className,
    canInstantClose = true,
    onClose
}) {
    const modalRef = useRef<HTMLDivElement>(null);
    const alignRef = useRef<HTMLDivElement>(null);
    const portals = document.getElementById("portals") as HTMLDivElement;

    const handleClose = () => {
        if (!isOpen || !modalRef.current) return;

        modalRef.current.classList.add("removed");

        if (onClose) debounce(onClose, 300, false)();
    }

    const handleActionClick = (e: React.MouseEvent<Element, MouseEvent>, index: number) => {
        var currentButton = actions[index];

        if (currentButton.isClosing !== false) handleClose();
        if (currentButton.onClick) currentButton.onClick(e);
    }

    useClickAway(alignRef, () => {
        if (!isOpen || !canInstantClose) return;

        handleClose();
    });

    useEffect(() => isOpen && canInstantClose ? keyboardListeners({
        onEsc: handleClose
    }) : undefined, [ isOpen, canInstantClose ]);

    useHistoryBack({
        isActive: isOpen && canInstantClose,
        onBack: handleClose
    });

    if (!isOpen) return null;

    const fullClassList = createClassName(
        "Modal", 
        avatar && "with-avatar",
        className && className
    );

    return ReactDOM.createPortal((
        <div className={fullClassList} ref={modalRef} role="dialog" tabIndex={-1}>
            <div className="align" ref={alignRef}>
                <div className="title">
                    {avatar && <Avatar user={avatar} micro shouldView={false} />}
                    <span>{title}</span>
                </div>
                <div className="subtitle">{subtitle}</div>
                <div className="actions">
                    {actions.map((action, i) => (
                        <Button 
                            color="secondary" 
                            key={i} 
                            ripple 
                            {...{
                                ...action,
                                onClick: e => handleActionClick(e, i)
                            }} 
                        />
                    ))}
                </div>
            </div>
        </div>
    ), portals);
}

export default Modal;