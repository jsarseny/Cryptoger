import React, {
    useRef, 
    useState,
    Fragment,
    useEffect
} from "react";

import useLang from "../../../hooks/useLang";
import createClassName from "../../../utils/createClassName";
import createAttachment from "../../middle/helpers/createAttachment";

import { ApiUser } from "../../../api/types";
import { selectSelf } from "../../../modules/selectors/users";
import { isValidUsername } from "../../../modules/common/users";

import Icon from "../../ui/Icon";
import Input from "../../ui/Input";
import Ripple from "../../ui/Ripple";
import Loader from "../../ui/Loader";
import Button from "../../ui/Button";
import Avatar from "../../common/Avatar";

import "./Account.scss";

type ComponentState = {
    componentLoading: boolean;
    sendLoading: boolean;
    testUsernameLoading: boolean;
    isUsernameTaken: boolean;
}

type Fullname = {
    firstname: string;
    surname: string;
}
type AccountEditState = {
    source: ApiUser | null;
    current: ApiUser | null;
}

const Account: React.FC = function() {
    const avatarInputRef = useRef<HTMLInputElement>(null);
    const usernameInputTimeout = useRef<any>(null);

    const lang = useLang();

    const [ state, setState ] = useState<ComponentState>({
        componentLoading: true,
        sendLoading: false,
        testUsernameLoading: false,
        isUsernameTaken: false
    });
    const [ user, setUser ] = useState<AccountEditState>({
        source: null,
        current: null
    });
    const [ incorrectInputs, setIncorrectInputs ] = useState<string[]>([]);
    const [ fullname, setFullname ] = useState<Fullname>({
        firstname: "",
        surname: ""
    });

    const revokeChanges = function() {
        if (!user.source || !user.current) return;
        var [ firstname, surname ] = user.source.fullname.split(" ");
        setFullname({ firstname, surname });

        if (/^blob:/g.test(user.current.photo)) URL.revokeObjectURL(user.current.photo);
        return setUser({
            ...user,
            current: user.source
        });
    }
    const applyChanges = function() {

    }
    
    const handleFileChoice = function(e: React.ChangeEvent<HTMLInputElement>) {
        if (!user.current) return;

        const inputFiles = avatarInputRef.current!.files;
        const currentFile = inputFiles && inputFiles[0];

        if (!currentFile || !(currentFile instanceof File) || !/^image\//.test(currentFile.type)) return false;

        const previewAvatar = createAttachment(currentFile);

        if (/^blob:/g.test(user.current.photo)) URL.revokeObjectURL(user.current.photo);

        setUser({
            ...user,
            current: {
                ...user.current,
                photo: previewAvatar.blob
            }
        });

        return avatarInputRef.current!.value = "";
    }

    const handleInput = function(e: React.KeyboardEvent<HTMLInputElement>) {
        const input = e.target as HTMLInputElement;
        var value = input.value;

        if (!user.current) return;
        
        if (/^(firstname|surname)$/.test(input.name)) return setFullname({
            ...fullname,
            [ input.name ]: value
        });

        if ("username" === input.name) value = "@" + value;

        return setUser({
            ...user,
            current: {
                ...user.current,
                [ input.name ]: value
            }
        });
    }

    useEffect(() => {
        if (!user.current) return;
        var incorrects: string[] = [];

        [ "firstname", "surname", "description", "username" ].forEach(key =>{
            if ("username" === key) {
                clearInterval(usernameInputTimeout.current);

                if (user.current![key] === user.source![key]) 
                    return setState({ ...state, testUsernameLoading: false, isUsernameTaken: false });

                setState({ ...state, testUsernameLoading: true });

                return usernameInputTimeout.current = window.setTimeout(() => {
                    let username = user.current![key].replace(/^@/i, "");
                    if (
                        !/^[a-zA-Z0-9_]*$/ig.test(username)
                        || username.length < 5
                        || username.length > 15
                    ) {
                        incorrects.push(key);
                        return setState({ ...state, testUsernameLoading: false });
                    } else {
                        return isValidUsername(user.current!.username).then((valid) => {
                            valid ? true : incorrects.push(key);
                            return setState({ ...state, testUsernameLoading: false, isUsernameTaken: !valid });
                        });
                    }
                }, 650);
            }
        });

        return setIncorrectInputs(incorrects);
    }, [ user.current ]);

    useEffect(function() {
        if (!user.current) return;
        setUser({
            ...user,
            current: {
                ...user.current,
                fullname: fullname.firstname + " " + fullname.surname
            }
        });
    }, [ fullname ]);

    useEffect(() => {
        (async () => {
            const me = await selectSelf();
            if (!me) return;
            const [ firstname, surname ] = me.fullname.split(" ");

            setUser({ source: me, current: me });
            setFullname({ firstname, surname });
            setState({ ...state, componentLoading: false });
        })();
    }, []);

    if (state.componentLoading || !user.current) return <Loader subtitle="Fetching data..." filled />

    const renderUsernameValidation = function(): JSX.Element {
        const username = user.current!.username;
        
        if (state.testUsernameLoading) return <Loader />
        if (state.isUsernameTaken) return (<span className="negative"><b>{username}</b> {lang("Left.ScreenAccountUsernameTaken")}</span>);
        if (incorrectInputs.includes("username")) return (<span className="negative"><b>{username}</b> {lang("Left.ScreenAccountUsernameIncorrect")}</span>);

        return <Fragment><b className="ok">{username}</b> {lang("Left.ScreenAccountUsernameValid")}</Fragment>
    }

    return (
        <div className="Account">
            <div className="infoblock ignore-solid">
                <div className="account-photo">
                    <div className="photo">
                        <Avatar user={user.current} shouldView={true} />

                        <input 
                            type="file"
                            accept="image/*" 
                            id="AccountEditPhoto"
                            className="hidden"
                            ref={avatarInputRef}
                            multiple={false}
                            onChange={handleFileChoice} 
                        />
                    </div>
                    <label htmlFor="AccountEditPhoto" className="photo-control ripple">
                        <div className="text">{lang("Left.ScreenAccountChangePhoto")}</div>
                        <div className="icon">
                            <i className="uil uil-angle-right-b" />
                        </div>
                        <Ripple />
                    </label>
                </div>
            </div>
            <div className="infoblock ignore-solid">
                <span className="title">{lang("Left.ScreenAccountPersonalData")}</span>
                <div className="account-info">
                    <Input
                        round
                        name="firstname"
                        label={lang("Auth.Firstname")}
                        value={fullname.firstname}
                        negative={incorrectInputs.includes("firstname")}
                        onInput={handleInput}
                        placeholder=" "
                    />
                    <Input
                        round
                        name="surname"
                        label={lang("Auth.Surname")}
                        value={fullname.surname}
                        negative={incorrectInputs.includes("surname")}
                        onInput={handleInput}
                        placeholder=" "
                    />
                    <span className="infoblock-subtitle">{lang("Left.ScreenAccountPersonalDataDescription")}</span>
                </div>
            </div>
            <div className="infoblock ignore-solid">
                <span className="title">{lang("Left.ScreenAccountExtra")}</span>
                <div className="account-info">
                    <Input
                        round
                        name="description"
                        label={lang("Left.ScreenAccountBio")}
                        value={user.current.description}
                        negative={incorrectInputs.includes("description")}
                        onInput={handleInput}
                        placeholder=" "
                    />

                    <Input
                        round
                        name="username"
                        label={lang("Left.ScreenAccountUsername")}
                        value={user.current.username.replace(/^@/ig, "")}
                        negative={incorrectInputs.includes("username")}
                        onInput={handleInput}
                        placeholder=" "
                    />

                    <span className="infoblock-subtitle">
                        You can use <b>a-z</b>, <b>0-9</b> and <b>underscores</b> for username.<br />
                        Length: 5-15 characters.<br />

                        <div className="username-validator">
                            {renderUsernameValidation()}
                        </div>
                    </span>
                </div>
            </div>
            <div className="infoblock ignore-solid">
                <div className="account-control">
                    <Button 
                        className="revokeChanges"
                        color="primary"
                        ripple
                        onClick={revokeChanges}
                        title="Restore changes"
                    >
                        <Icon icon="refresh" />
                    </Button>

                    <Button 
                        className={createClassName("applyChanges", !state.sendLoading && "filled")}
                        color="primary"
                        loading={state.sendLoading}
                        children={lang("Misc.Apply")}
                        ripple
                        disabled={incorrectInputs.length > 0 || state.testUsernameLoading}
                        title="Apply changes"
                        onClick={applyChanges}
                    />
                </div>
            </div>
        </div>
    );
}

export default Account;