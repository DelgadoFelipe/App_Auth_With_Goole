//REACT
import React, { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import {
    SafeAreaView,
    View,
    Text,
    TouchableOpacity,
    Image,
    Keyboard,
    TouchableWithoutFeedback,
    KeyboardAvoidingView,
    Dimensions,
    StyleSheet,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';

//STYLES
import styles from '../styles/styles.js';

//BIBLIOTECAS
import { TextInput } from 'react-native-paper';
import { GoogleSignin } from "@react-native-google-signin/google-signin";
import { GoogleAuthProvider, signInWithCredential } from "firebase/auth";

//UTILS
import { auth } from "../firebase.js";

// Credenciais para o login
// Email: fedelgadoo86@gmail.com
// Senha: 12345678

type User = {
    email: string,
    password: string,
    TOKEN_GOOGLE?: string, 
}

export default function LoginView() {
    const urlApi = 'https://project.sferra.com.br/api';
    const navigation = useNavigation<any>();
    
    const [loading, setLoading] = useState(false);
    const [email, setEmail] = useState('');
    const [pwd, setPwd] = useState('');

    useFocusEffect(
        useCallback(() => {
            setEmail('fedelgadoo86@gmail.com');
            setPwd('12345678');
        }, [])
    )

    // Configuração do Google Sign-In, para configurar o webClientId correto de acordo com a credential criada no console.cloud
    useEffect(() => {
        GoogleSignin.configure({
            webClientId: "245827016252-7elcr25k0r5pmbnlg85op7eus28n9saf.apps.googleusercontent.com",
        });
    }, []);

    const logon = async (google: boolean, infoGoogle?: any) => {
        try {    
            const jsonUser: User = {
                email: google ? infoGoogle.email : email,
                password: google ? '12345678' : pwd,
                TOKEN_GOOGLE : google ? infoGoogle.uid : '',
            }
        
            setLoading(true);
            
            const response = await fetch(`${urlApi}/login`, {
                method: 'POST',
                headers: {'Content-Type': 'Application/json'},
                body: JSON.stringify(jsonUser)
            })

            const responseData = await response.json();
            
            if (responseData.status == "success") {
                setLoading(false);
                navigation.navigate("successView");
            }
            else {
                setLoading(false);
                console.log('Erro em logon: ' + response.status)
            }
        }
        catch(err) {
            setLoading(false);
            console.error('Erro em logon: ' + err)
        }
    }

    const logonWithGoogle = async () => {
        try {
            //Verifica se o dispositivo tem o Google Play Services instalado e atualizado
            await GoogleSignin.hasPlayServices();

            //Abre a tela do login do Google e aguarda o retorno do usuário
            //Quando o usuário escolhe a conta, retorna idToken, nome do usuário, email etc.
            const userInfo = await GoogleSignin.signIn();
            // console.log(`Google response: ${JSON.stringify(userInfo)}`);
            
            if (userInfo.data) {
                const idToken = userInfo.data.idToken;
                
                if (!idToken) throw new Error('Google não retornou o idToken');

                //Faz com que o firebase valide o token recebido do Google e retorne as credenciais do usuário
                const credential = GoogleAuthProvider.credential(idToken);

                const userCredential = await signInWithCredential(auth, credential);

                logon(true, userCredential.user);

                // console.log(`Usuário logado: ${JSON.stringify(userCredential.user)}`)
            }   
        }   
        catch(err) {
            console.error(`Erro em logon com Google: ${err}`);
        }
    }

    return (
        <KeyboardAvoidingView style={[styles.areaScreen, {justifyContent: 'center', alignItems: 'center'}]}>
            <TouchableWithoutFeedback>
                <View style={styles.areaLogin}>
                    <TextInput
                        mode="outlined" 
                        label="Email"
                        autoFocus
                        placeholder="Informe seu email"
                        value={email}
                        onChangeText={text => setEmail(text)}
                        theme={{ colors: { primary: "#0048FF" } }}
                        disabled={loading}
                    />

                    <TextInput
                        mode="outlined" 
                        label="Senha"
                        placeholder="Informe sua senha"
                        style={{marginTop: 10}}
                        value={pwd}
                        onChangeText={text => setPwd(text)}
                        theme={{ colors: { primary: "#0048FF" } }}
                        disabled={loading}
                    />

                    {(loading) ? (
                        <TouchableOpacity style={[styles.buttonLogin, {backgroundColor: '#0048FF', borderColor: '#fff'}]}>
                            <Text style={[styles.textLogin, {color: '#fff', fontSize: 20}]}>...</Text>
                        </TouchableOpacity>  
                    ):(
                        <TouchableOpacity style={[styles.buttonLogin, {backgroundColor: '#fff'}]} onPress={() => logon(false)}>
                            <Text style={styles.textLogin}>Log In</Text>
                        </TouchableOpacity>  
                    )}                  

                    <TouchableOpacity style={[styles.buttonLoginGoogle, {backgroundColor: '#fff'}]} onPress={() =>logonWithGoogle()}>
                        <Text style={[styles.textLogin, {marginRight: 15, color: '#323232'}]}>Google</Text>
                        <Image source={require('../assets/logo-google.png')} style={{width: 23, height: 23}} />
                    </TouchableOpacity> 
                </View>
            </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
    )
}
