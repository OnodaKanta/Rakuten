"use client"; // この行は、このコンポーネントがブラウザで動作することを示します

import { useState, useEffect, FormEvent, ChangeEvent } from 'react';

// --- 型定義 ---
interface StockItem {
  _id: { $oid: string };
  name: string;
  quantity: number;
  unit: string;
  category: string;
  expiryDate?: string;
  storageLocation?: string;
  notes?: string;
}

interface UserProfile {
  email: string;
  fullName: string;
  age: number;
  gender: string;
  weight: number;
  allergies: string;
  hasPets: boolean;
  conditions: string;
  icon: string;
}

// --- メインコンポーネント (画面表示の司令塔) ---
export default function HomePage() {
  const [appState, setAppState] = useState<'loading' | 'auth' | 'profileSetup' | 'mainApp'>('loading');
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [tempEmail, setTempEmail] = useState<string | null>(null);

  // ページ読み込み時にログイン状態をチェック
  useEffect(() => {
    const loggedInUserEmail = localStorage.getItem('currentLoggedInUser');
    if (loggedInUserEmail) {
      const storedProfileJSON = localStorage.getItem(loggedInUserEmail);
      if (storedProfileJSON) {
        const storedProfile = JSON.parse(storedProfileJSON);
        setCurrentUser(storedProfile);
        setAppState('mainApp');
      } else {
        localStorage.removeItem('currentLoggedInUser');
        setAppState('auth');
      }
    } else {
      setAppState('auth');
    }
  }, []);

  const onRegisterSuccess = (email: string) => {
    setTempEmail(email);
    setAppState('profileSetup');
  };

  const onProfileSetupComplete = (profile: UserProfile) => {
    localStorage.setItem(profile.email, JSON.stringify(profile));
    localStorage.setItem('currentLoggedInUser', profile.email);
    setCurrentUser(profile);
    setAppState('mainApp');
  };
  
  const onLoginSuccess = (email: string) => {
    const storedProfileJSON = localStorage.getItem(email);
    let userProfile: UserProfile;

    if (storedProfileJSON) {
      userProfile = JSON.parse(storedProfileJSON);
    } else {
      userProfile = {
        email: email, fullName: "ようこそ！", age: 0, gender: "other",
        weight: 0, allergies: "", hasPets: false, conditions: "", icon: "👤"
      };
      localStorage.setItem(email, JSON.stringify(userProfile));
    }
    
    localStorage.setItem('currentLoggedInUser', email);
    setCurrentUser(userProfile);
    setAppState('mainApp');
  };

  const onProfileUpdate = (updatedProfile: UserProfile) => {
    localStorage.setItem(updatedProfile.email, JSON.stringify(updatedProfile));
    setCurrentUser(updatedProfile);
  };

  const handleLogout = () => {
    localStorage.removeItem('currentLoggedInUser');
    setCurrentUser(null);
    setAppState('auth');
  };
  
  if (appState === 'loading') {
    return <main className="flex min-h-screen flex-col items-center justify-center p-8 bg-gray-100"><div>読み込み中...</div></main>;
  }
  if (appState === 'auth') {
    return <AuthPage onLoginSuccess={onLoginSuccess} onRegisterSuccess={onRegisterSuccess} />;
  }
  if (appState === 'profileSetup' && tempEmail) {
    return <ProfileSetupPage email={tempEmail} onComplete={onProfileSetupComplete} />;
  }
  if (appState === 'mainApp' && currentUser) {
    return <StockManagementPage user={currentUser} onLogout={handleLogout} onProfileUpdate={onProfileUpdate} />;
  }
  
  return <AuthPage onLoginSuccess={onLoginSuccess} onRegisterSuccess={onRegisterSuccess} />;
}


// --- 認証画面コンポーネント (変更なし) ---
function AuthPage({ onLoginSuccess, onRegisterSuccess }: { onLoginSuccess: (email: string) => void; onRegisterSuccess: (email: string) => void; }) {
  const [authView, setAuthView] = useState<'login' | 'register'>('login');

  const handleLogin = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const email = new FormData(e.currentTarget).get('email') as string;
    onLoginSuccess(email);
  };
  const handleRegister = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const email = new FormData(e.currentTarget).get('email') as string;
    onRegisterSuccess(email);
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8 bg-gray-100">
      <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-lg">
        {authView === 'login' ? (
          <div>
            <h2 className="text-3xl font-bold text-center text-gray-800 mb-6">ログイン</h2>
            <form onSubmit={handleLogin}>
                <div className="mb-4">
                  <label className="block text-gray-700 mb-2" htmlFor="login-email">メールアドレス</label>
                  <input className="w-full p-3 border rounded-lg text-black" type="email" id="login-email" name="email" required />
                </div>
                <div className="mb-6">
                  <label className="block text-gray-700 mb-2" htmlFor="login-password">パスワード</label>
                  <input className="w-full p-3 border rounded-lg text-black" type="password" id="login-password" name="password" required />
                </div>
                <button type="submit" className="w-full bg-blue-500 text-white p-3 rounded-lg hover:bg-blue-600 transition-colors">ログイン</button>
            </form>
            <p className="text-center mt-6 text-gray-600">アカウントをお持ちでないですか？ <button onClick={() => setAuthView('register')} className="text-blue-500 hover:underline">新規登録はこちら</button></p>
          </div>
        ) : (
          <div>
            <h2 className="text-3xl font-bold text-center text-gray-800 mb-6">新規登録</h2>
            <form onSubmit={handleRegister}>
                 <div className="mb-4">
                  <label className="block text-gray-700 mb-2" htmlFor="register-email">メールアドレス</label>
                  <input className="w-full p-3 border rounded-lg text-black" type="email" id="register-email" name="email" required />
                </div>
                <div className="mb-6">
                  <label className="block text-gray-700 mb-2" htmlFor="register-password">パスワード</label>
                  <input className="w-full p-3 border rounded-lg text-black" type="password" id="register-password" name="password" required />
                </div>
                <button type="submit" className="w-full bg-green-500 text-white p-3 rounded-lg hover:bg-green-600 transition-colors">登録する</button>
            </form>
            <p className="text-center mt-6 text-gray-600">すでにアカウントをお持ちですか？ <button onClick={() => setAuthView('login')} className="text-blue-500 hover:underline">ログインはこちら</button></p>
          </div>
        )}
      </div>
    </main>
  );
}


// --- プロフィール登録画面コンポーネント (変更なし) ---
function ProfileSetupPage({ email, onComplete }: { email: string, onComplete: (profile: UserProfile) => void; }) {
    const [selectedIcon, setSelectedIcon] = useState('👤');
    const icons = ['👤', '🧑‍💻', '🎨', '🐶', '😺'];

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const profile: UserProfile = {
            email: email,
            fullName: formData.get('fullName') as string,
            age: parseInt(formData.get('age') as string, 10),
            gender: formData.get('gender') as string,
            weight: parseFloat(formData.get('weight') as string),
            allergies: formData.get('allergies') as string,
            hasPets: formData.get('hasPets') === 'yes',
            conditions: formData.get('conditions') as string,
            icon: selectedIcon,
        };
        onComplete(profile);
    };

    return (
        <main className="flex min-h-screen flex-col items-center justify-center p-8 bg-gray-100">
            <div className="w-full max-w-lg bg-white p-8 rounded-xl shadow-lg">
                <h2 className="text-3xl font-bold text-center text-gray-800 mb-2">プロフィール登録</h2>
                <p className="text-center text-gray-500 mb-6">あなたの情報を登録してください。</p>
                <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                        <label className="block text-gray-700 mb-2">プロフィールアイコン</label>
                        <div className="flex justify-center gap-4">
                            {icons.map(icon => (
                                <div key={icon} onClick={() => setSelectedIcon(icon)}
                                     className={`text-4xl p-2 rounded-full cursor-pointer transition-all ${selectedIcon === icon ? 'bg-blue-200 ring-2 ring-blue-500' : 'bg-gray-200'}`}>
                                    {icon}
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="mb-4">
                        <label className="block text-gray-700 mb-2" htmlFor="fullName">氏名</label>
                        <input className="w-full p-3 border rounded-lg text-black" type="text" id="fullName" name="fullName" required />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                        <div>
                            <label className="block text-gray-700 mb-2" htmlFor="age">年齢</label>
                            <input className="w-full p-3 border rounded-lg text-black" type="number" id="age" name="age" required />
                        </div>
                        <div>
                            <label className="block text-gray-700 mb-2" htmlFor="gender">性別</label>
                            <select name="gender" id="gender" className="w-full p-3 border rounded-lg bg-white text-black" required>
                                <option value="">選択...</option>
                                <option value="male">男性</option>
                                <option value="female">女性</option>
                                <option value="other">その他</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-gray-700 mb-2" htmlFor="weight">体重(kg)</label>
                            <input className="w-full p-3 border rounded-lg text-black" type="number" id="weight" name="weight" step="0.1" required />
                        </div>
                    </div>
                    <div className="mb-4">
                        <label className="block text-gray-700 mb-2">ペットの有無</label>
                        <div className="flex gap-4">
                            <label className="flex items-center text-black"><input type="radio" name="hasPets" value="yes" className="mr-2" />はい</label>
                            <label className="flex items-center text-black"><input type="radio" name="hasPets" value="no" className="mr-2" defaultChecked />いいえ</label>
                        </div>
                    </div>
                    <div className="mb-4">
                        <label className="block text-gray-700 mb-2" htmlFor="allergies">アレルギー</label>
                        <textarea id="allergies" name="allergies" rows={2} className="w-full p-3 border rounded-lg text-black" placeholder="例：卵、そば"></textarea>
                    </div>
                    <div className="mb-6">
                        <label className="block text-gray-700 mb-2" htmlFor="conditions">持病や常用薬</label>
                        <textarea id="conditions" name="conditions" rows={2} className="w-full p-3 border rounded-lg text-black" placeholder="例：高血圧、痛み止め"></textarea>
                    </div>
                    <button type="submit" className="w-full bg-blue-500 text-white p-3 rounded-lg hover:bg-blue-600 transition-colors">利用を開始する</button>
                </form>
            </div>
        </main>
    );
}


// --- 備蓄品管理画面コンポーネント ---
function StockManagementPage({ user, onLogout, onProfileUpdate }: { user: UserProfile; onLogout: () => void; onProfileUpdate: (profile: UserProfile) => void; }) {
  const [items, setItems] = useState<StockItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const API_BASE_URL = 'http://localhost:5001/api/v1/items';

  const fetchItems = async () => {
    setLoading(true);
    setMessage('');
    try {
      const response = await fetch(API_BASE_URL);
      if (!response.ok) throw new Error('Network response was not ok');
      const data: StockItem[] = await response.json();
      setItems(data);
      if (data.length === 0) setMessage('備蓄品はまだ登録されていません。');
    } catch (error) {
      console.error('データの取得に失敗しました:', error);
      setMessage('データの取得に失敗しました。バックエンドサーバーが起動しているか確認してください。');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  // ★★★ NEW! フォームのリセットに関するエラーを修正 ★★★
  const handleNewItemSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget; // フォームへの参照を先に取得
    const formData = new FormData(form);
    const newItemData = {
      name: formData.get('name') as string,
      quantity: parseInt(formData.get('quantity') as string, 10),
      unit: formData.get('unit') as string,
      category: formData.get('category') as string,
      expiryDate: formData.get('expiryDate') as string || null,
      storageLocation: formData.get('storageLocation') as string,
      notes: formData.get('notes') as string,
    };
    try {
      const response = await fetch(API_BASE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newItemData),
      });
      if (!response.ok) throw new Error('登録に失敗しました。');
      await fetchItems(); // awaitで完了を待つ
      form.reset(); // 取得しておいた参照を使ってフォームをリセット
    } catch (error) {
      console.error('登録エラー:', error);
      alert('備蓄品の登録に失敗しました。');
    }
  };

  const handleQuantityChange = async (itemId: string, newQuantity: number) => {
    if (newQuantity < 0) return;

    try {
      const response = await fetch(`${API_BASE_URL}/${itemId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quantity: newQuantity }),
      });
      if (!response.ok) throw new Error('数量の更新に失敗しました。');
      
      setItems(currentItems => 
        currentItems.map(item => 
          item._id.$oid === itemId ? { ...item, quantity: newQuantity } : item
        )
      );
    } catch (error) {
      console.error('数量更新エラー:', error);
      alert('数量の更新に失敗しました。');
    }
  };

  const handleDeleteItem = async (itemId: string) => {
    if (!window.confirm("この備蓄品を削除しますか？")) return;

    try {
      const response = await fetch(`${API_BASE_URL}/${itemId}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('削除に失敗しました。');
      
      setItems(currentItems => currentItems.filter(item => item._id.$oid !== itemId));
    } catch (error) {
      console.error('削除エラー:', error);
      alert('削除に失敗しました。');
    }
  };
  
  const groupedItems = items.reduce((acc, item) => {
    const category = item.category || 'その他';
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(item);
    return acc;
  }, {} as Record<string, StockItem[]>);
  
  const categoryOrder = ['食料', '水', '生活用品', '医薬品'];
  const sortedCategories = Object.keys(groupedItems).sort((a, b) => {
    const indexA = categoryOrder.indexOf(a);
    const indexB = categoryOrder.indexOf(b);
    if (indexA > -1 && indexB > -1) return indexA - indexB;
    if (indexA > -1) return -1;
    if (indexB > -1) return 1;
    return a.localeCompare(b);
  });


  return (
    <>
      <main className="flex min-h-screen flex-col items-center p-8 bg-gray-50">
        <div className="w-full max-w-4xl">
          <header className="flex justify-between items-center mb-8 bg-white p-4 rounded-lg shadow-md">
              <div onClick={() => setIsModalOpen(true)} className="flex items-center gap-4 cursor-pointer">
                  <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-2xl ring-2 ring-blue-400">
                      {user.icon}
                  </div>
                  <div>
                      <span className="font-semibold text-gray-700">ようこそ、</span>
                      <span className="ml-1 text-blue-600 font-bold">{user.fullName}さん</span>
                  </div>
              </div>
              <button onClick={onLogout} className="bg-red-500 text-white px-4 py-2 rounded-md hover:bg-red-600 transition-colors">
                  ログアウト
              </button>
          </header>

          <h1 className="text-4xl font-bold text-center text-gray-800 mb-8">
            我が家の備蓄品
          </h1>

          <div className="bg-white p-6 rounded-lg shadow-md mb-8">
            <h2 className="text-2xl font-semibold mb-4 text-gray-700">新しい備蓄品を登録</h2>
            <form onSubmit={handleNewItemSubmit}>
              <div className="mb-4">
                <label htmlFor="name" className="block text-gray-600 mb-1">品名</label>
                <input type="text" id="name" name="name" required className="w-full p-2 border rounded-md text-black" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label htmlFor="quantity" className="block text-gray-600 mb-1">数量</label>
                  <input type="number" id="quantity" name="quantity" required className="w-full p-2 border rounded-md text-black" />
                </div>
                <div>
                  <label htmlFor="unit" className="block text-gray-600 mb-1">単位</label>
                  <input type="text" id="unit" name="unit" required className="w-full p-2 border rounded-md text-black" />
                </div>
              </div>
              <div className="mb-4">
                 <label htmlFor="category" className="block text-gray-600 mb-1">カテゴリ</label>
                 <input type="text" id="category" name="category" required className="w-full p-2 border rounded-md text-black" />
              </div>
               <div className="mb-4">
                  <label htmlFor="expiryDate" className="block text-gray-600 mb-1">消費期限</label>
                  <input type="date" id="expiryDate" name="expiryDate" className="w-full p-2 border rounded-md text-black" />
              </div>
              <div className="mb-4">
                  <label htmlFor="storageLocation" className="block text-gray-600 mb-1">保管場所</label>
                  <input type="text" id="storageLocation" name="storageLocation" className="w-full p-2 border rounded-md text-black" />
              </div>
               <div className="mb-4">
                  <label htmlFor="notes" className="block text-gray-600 mb-1">メモ</label>
                  <textarea id="notes" name="notes" rows={2} className="w-full p-2 border rounded-md text-black"></textarea>
              </div>
              <button type="submit" className="w-full bg-blue-500 text-white p-3 rounded-md hover:bg-blue-600 transition-colors">
                登録する
              </button>
            </form>
          </div>

          <h2 className="text-2xl font-semibold mb-4 text-gray-700">備蓄品リスト</h2>
          {loading && <p className="text-center text-gray-500">読み込み中...</p>}
          {message && !loading && <p className="text-center text-gray-500">{message}</p>}
          
          <div className="space-y-6">
            {sortedCategories.map(category => (
              <div key={category}>
                <h3 className="text-xl font-bold text-gray-800 border-b-2 border-blue-200 pb-2 mb-3">{category}</h3>
                <ul className="space-y-4">
                  {groupedItems[category].map((item) => (
                    <li key={item._id.$oid} className="bg-white p-4 rounded-lg shadow-md flex items-center justify-between">
                      <div className="flex-1">
                        <h4 className="text-lg font-bold text-gray-800">{item.name}</h4>
                        <div className="text-sm text-gray-600 mt-1">
                          <span>保管場所: {item.storageLocation || '未設定'}</span>
                          <span className="mx-2">|</span>
                          <span>消費期限: {item.expiryDate ? new Date(item.expiryDate).toLocaleDateString() : 'なし'}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                          <button onClick={() => handleQuantityChange(item._id.$oid, item.quantity - 1)}
                                  className="w-8 h-8 rounded-full bg-gray-200 text-lg font-bold hover:bg-gray-300 transition-colors">-</button>
                          <span className="text-lg font-semibold text-blue-600 w-10 text-center">{item.quantity} {item.unit}</span>
                          <button onClick={() => handleQuantityChange(item._id.$oid, item.quantity + 1)}
                                  className="w-8 h-8 rounded-full bg-gray-200 text-lg font-bold hover:bg-gray-300 transition-colors">+</button>
                        </div>
                        <button onClick={() => handleDeleteItem(item._id.$oid)}
                                className="text-red-500 hover:text-red-700 transition-colors">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

        </div>
      </main>

      {isModalOpen && (
        <ProfileEditModal
          user={user}
          onClose={() => setIsModalOpen(false)}
          onUpdate={(updatedProfile) => {
            onProfileUpdate(updatedProfile);
            setIsModalOpen(false);
          }}
        />
      )}
    </>
  );
}


// --- プロフィール編集モーダルコンポーネント (変更なし) ---
function ProfileEditModal({ user, onClose, onUpdate }: { user: UserProfile; onClose: () => void; onUpdate: (profile: UserProfile) => void; }) {
  const [editedUser, setEditedUser] = useState(user);
  const icons = ['👤', '🧑‍💻', '🎨', '🐶', '😺'];

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setEditedUser(prev => ({ ...prev, [name]: value }));
  };
  
  const handleRadioChange = (e: ChangeEvent<HTMLInputElement>) => {
    setEditedUser(prev => ({ ...prev, hasPets: e.target.value === 'yes' }));
  };

  const handleIconClick = (icon: string) => {
    setEditedUser(prev => ({ ...prev, icon }));
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onUpdate(editedUser);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-lg relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-3xl text-gray-500 hover:text-gray-800">&times;</button>
        <h2 className="text-3xl font-bold text-center text-gray-800 mb-6">プロフィール編集</h2>
        <form onSubmit={handleSubmit}>
           <div className="mb-4">
                <label className="block text-gray-700 mb-2">プロフィールアイコン</label>
                <div className="flex justify-center gap-4">
                    {icons.map(icon => (
                        <div key={icon} onClick={() => handleIconClick(icon)}
                             className={`text-4xl p-2 rounded-full cursor-pointer transition-all ${editedUser.icon === icon ? 'bg-blue-200 ring-2 ring-blue-500' : 'bg-gray-200'}`}>
                            {icon}
                        </div>
                    ))}
                </div>
            </div>
            <div className="mb-4">
                <label className="block text-gray-700 mb-2" htmlFor="fullName">氏名</label>
                <input value={editedUser.fullName} onChange={handleChange} className="w-full p-3 border rounded-lg text-black" type="text" id="fullName" name="fullName" required />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div>
                    <label className="block text-gray-700 mb-2" htmlFor="age">年齢</label>
                    <input value={editedUser.age} onChange={handleChange} className="w-full p-3 border rounded-lg text-black" type="number" id="age" name="age" required />
                </div>
                <div>
                    <label className="block text-gray-700 mb-2" htmlFor="gender">性別</label>
                    <select value={editedUser.gender} onChange={handleChange} name="gender" id="gender" className="w-full p-3 border rounded-lg bg-white text-black" required>
                        <option value="male">男性</option>
                        <option value="female">女性</option>
                        <option value="other">その他</option>
                    </select>
                </div>
                <div>
                    <label className="block text-gray-700 mb-2" htmlFor="weight">体重(kg)</label>
                    <input value={editedUser.weight} onChange={handleChange} className="w-full p-3 border rounded-lg text-black" type="number" id="weight" name="weight" step="0.1" required />
                </div>
            </div>
            <div className="mb-4">
                <label className="block text-gray-700 mb-2">ペットの有無</label>
                <div className="flex gap-4">
                    <label className="flex items-center text-black"><input type="radio" name="hasPets" value="yes" className="mr-2" checked={editedUser.hasPets} onChange={handleRadioChange}/>はい</label>
                    <label className="flex items-center text-black"><input type="radio" name="hasPets" value="no" className="mr-2" checked={!editedUser.hasPets} onChange={handleRadioChange}/>いいえ</label>
                </div>
            </div>
            <div className="mb-4">
                <label className="block text-gray-700 mb-2" htmlFor="allergies">アレルギー</label>
                <textarea value={editedUser.allergies} onChange={handleChange} id="allergies" name="allergies" rows={2} className="w-full p-3 border rounded-lg text-black" placeholder="例：卵、そば"></textarea>
            </div>
            <div className="mb-6">
                <label className="block text-gray-700 mb-2" htmlFor="conditions">持病や常用薬</label>
                <textarea value={editedUser.conditions} onChange={handleChange} id="conditions" name="conditions" rows={2} className="w-full p-3 border rounded-lg text-black" placeholder="例：高血圧、痛み止め"></textarea>
            </div>
            <button type="submit" className="w-full bg-green-500 text-white p-3 rounded-lg hover:bg-green-600 transition-colors">更新する</button>
        </form>
      </div>
    </div>
  );
}

