import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { ScrollView, View } from "react-native";
import {
    Appbar,
    Button,
    Dialog,
    List,
    Portal,
    Surface,
    Text,
    TextInput,
} from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";

type Siswa = {
    id: string;
    nama: string;
    kelas: string;
    jurusan: string;
};

export default function SiswaPage() {
    const [siswaList, setSiswaList] = useState<Siswa[]>([]);
    const [nama, setNama] = useState("");
    const [kelas, setKelas] = useState("");
    const [jurusan, setJurusan] = useState("");
    const [loading, setLoading] = useState(true);
    const [visible, setVisible] = useState(false);
    const [editId, setEditId] = useState<string | null>(null);
    const [editNama, setEditNama] = useState("");
    const [editKelas, setEditKelas] = useState("");
    const [editJurusan, setEditJurusan] = useState("");

    async function loadSiswa() {
        const storedSiswa = await AsyncStorage.getItem("siswa");
        if (storedSiswa) {
            setSiswaList(JSON.parse(storedSiswa));
        }
        setLoading(false);
    }

    useEffect(() => {
        loadSiswa();
    }, []);

    async function addSiswa() {
        if (!nama.trim() || !kelas.trim() || !jurusan.trim()) {
            return;
        }

        const newSiswa: Siswa = {
            id: Math.random().toString(),
            nama: nama.trim(),
            kelas: kelas.trim(),
            jurusan: jurusan.trim(),
        };
        
        const updatedSiswaList = [...siswaList, newSiswa];
        setSiswaList(updatedSiswaList);
        setNama("");
        setKelas("");
        setJurusan("");
        await AsyncStorage.setItem("siswa", JSON.stringify(updatedSiswaList));
    }

    async function deleteSiswa(id: string) {
        const updatedSiswaList = siswaList.filter((siswa) => siswa.id !== id);
        setSiswaList(updatedSiswaList);
        await AsyncStorage.setItem("siswa", JSON.stringify(updatedSiswaList));
    }

    function openEditDialog(siswa: Siswa) {
        setEditId(siswa.id);
        setEditNama(siswa.nama);
        setEditKelas(siswa.kelas);
        setEditJurusan(siswa.jurusan);
        setVisible(true);
    }

    async function saveEdit() {
        if (editId === null || !editNama.trim() || !editKelas.trim() || !editJurusan.trim()) {
            return;
        }

        const updatedSiswaList = siswaList.map((siswa) =>
            siswa.id === editId 
                ? { 
                    ...siswa, 
                    nama: editNama.trim(),
                    kelas: editKelas.trim(),
                    jurusan: editJurusan.trim()
                } 
                : siswa
        );
        
        setSiswaList(updatedSiswaList);
        setVisible(false);
        setEditId(null);
        setEditNama("");
        setEditKelas("");
        setEditJurusan("");
        await AsyncStorage.setItem("siswa", JSON.stringify(updatedSiswaList));
    }

    if (loading) {
        return (
            <View
                style={{
                    backgroundColor: "#f5f5f5",
                    flex: 1,
                    justifyContent: "center",
                    alignItems: "center",
                }}
            >
                <Text>Loading...</Text>
            </View>
        );
    }

    return (
        <SafeAreaView style={{ flex: 1 }}>
            <Appbar.Header>
                <Appbar.BackAction />
                <Appbar.Content title="Data Siswa" />
            </Appbar.Header>

            <View style={{ padding: 16, gap: 16, flex: 1 }}>
                <Surface style={{ padding: 16, elevation: 4, borderRadius: 12 }}>
                    <Text variant="titleMedium" style={{ marginBottom: 12 }}>
                        Tambah Data Siswa
                    </Text>
                    
                    <TextInput
                        value={nama}
                        label="Nama Siswa"
                        onChangeText={setNama}
                        mode="outlined"
                        style={{ marginBottom: 12 }}
                    />
                    
                    <TextInput
                        value={kelas}
                        label="Kelas"
                        onChangeText={setKelas}
                        mode="outlined"
                        style={{ marginBottom: 12 }}
                    />
                    
                    <TextInput
                        value={jurusan}
                        label="Jurusan"
                        onChangeText={setJurusan}
                        mode="outlined"
                        style={{ marginBottom: 16 }}
                    />
                    
                    <Button 
                        mode="contained" 
                        onPress={addSiswa}
                        disabled={!nama.trim() || !kelas.trim() || !jurusan.trim()}
                    >
                        Tambah Siswa
                    </Button>
                </Surface>

                <Text variant="titleMedium" style={{ marginTop: 8 }}>
                    Daftar Siswa ({siswaList.length})
                </Text>
                
                <ScrollView style={{ flex: 1 }}>
                    {siswaList.length === 0 ? (
                        <Surface style={{ padding: 20, borderRadius: 8, elevation: 1, alignItems: 'center' }}>
                            <Text variant="bodyLarge" style={{ color: '#666' }}>
                                Belum ada data siswa
                            </Text>
                        </Surface>
                    ) : (
                        siswaList.map((siswa) => (
                            <Surface
                                key={siswa.id}
                                style={{ marginBottom: 12, borderRadius: 8, elevation: 1 }}
                            >
                                <List.Item
                                    title={siswa.nama}
                                    description={() => (
                                        <View>
                                            <Text variant="bodyMedium">Kelas: {siswa.kelas}</Text>
                                            <Text variant="bodyMedium">Jurusan: {siswa.jurusan}</Text>
                                        </View>
                                    )}
                                    right={(props) => (
                                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                            <Button
                                                mode="text"
                                                onPress={() => openEditDialog(siswa)}
                                                style={{ marginRight: 8 }}
                                            >
                                                Edit
                                            </Button>
                                            <Button
                                                mode="text"
                                                textColor="red"
                                                onPress={() => deleteSiswa(siswa.id)}
                                            >
                                                Hapus
                                            </Button>
                                        </View>
                                    )}
                                />
                            </Surface>
                        ))
                    )}
                </ScrollView>
            </View>

            <Portal>
                <Dialog visible={visible} onDismiss={() => setVisible(false)}>
                    <Dialog.Title>Edit Data Siswa</Dialog.Title>
                    <Dialog.Content>
                        <TextInput
                            label="Nama Siswa"
                            value={editNama}
                            onChangeText={setEditNama}
                            mode="outlined"
                            style={{ marginBottom: 12 }}
                        />
                        <TextInput
                            label="Kelas"
                            value={editKelas}
                            onChangeText={setEditKelas}
                            mode="outlined"
                            style={{ marginBottom: 12 }}
                        />
                        <TextInput
                            label="Jurusan"
                            value={editJurusan}
                            onChangeText={setEditJurusan}
                            mode="outlined"
                        />
                    </Dialog.Content>
                    
                    <Dialog.Actions>
                        <Button onPress={() => setVisible(false)}>Batal</Button>
                        <Button 
                            onPress={saveEdit}
                            disabled={!editNama.trim() || !editKelas.trim() || !editJurusan.trim()}
                        >
                            Simpan
                        </Button>
                    </Dialog.Actions>
                </Dialog>
            </Portal>
        </SafeAreaView>
    );
}