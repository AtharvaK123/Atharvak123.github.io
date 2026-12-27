import org.teavm.jso.JSBody;
import org.teavm.jso.JSExport;

// Entry points for the portfolio UI. The projects keep their own state,
// drawing, event handlers, board setup, timekeeping and win/loss rules.
public class Runner {
    static JuliaSets julia;
    static MazeProject maze;
    static MineSweeper mines;
    public static void main(String[] args) {}

    @JSExport public static void startJulia(int width, int height) {
        julia = new JuliaSets();
        julia.width = width;
        julia.height = height;
    }
    @JSExport public static void renderJulia(int shape, int a, int b, int hue, int sat, int zoom, int bright) {
        julia.shapeBar.setValue(shape);
        julia.ABar.setValue(a);
        julia.BBar.setValue(b);
        julia.hueBar.setValue(hue);
        julia.satBar.setValue(sat);
        julia.zoomBar.setValue(zoom);
        julia.brightBar.setValue(bright);
        julia.paintComponent(new Graphics2D());
    }
    @JSExport public static void startMaze() {
        maze = new MazeProject();
        maze.frame.setSize(maze.maze[0].length * maze.dim, maze.maze.length * maze.dim);
        maze.paintComponent(new Graphics2D());
    }
    @JSExport public static int moveMaze(int code) {
        maze.keyPressed(new KeyEvent(code));
        maze.frame.setSize(maze.draw3D ? 1100 : maze.maze[0].length * maze.dim,
                           maze.draw3D ? 900 : maze.maze.length * maze.dim);
        maze.paintComponent(new Graphics2D());
        return maze.hRow == maze.endRow && maze.hCol == maze.endCol ? 1 : 0;
    }
    @JSExport public static int playerRow() { return maze.hRow; }
    @JSExport public static int playerColumn() { return maze.hCol; }
    @JSExport public static int facing() { return maze.hDir; }
    @JSExport public static int is3D() { return maze.draw3D ? 1 : 0; }

    @JSExport public static void startMines(int level) {
        JOptionPane.message = "";
        mines = new MineSweeper();
        if (level != 0) mines.actionPerformed(new ActionEvent(level == 1 ? mines.medium : mines.hard));
    }
    @JSExport public static int side() {return mines.grid.length;}
    @JSExport public static int mineCount() {return mines.numMines;}
    @JSExport public static int clicked() {return mines.firstClick ? 0 : 1;}
    @JSExport public static String result() {return JOptionPane.message;}
    @JSExport public static void reveal(int row, int col, int button) {
        if (mines.gameOn) mines.mouseReleased(new MouseEvent(mines.grid[row][col], button));
    }
    @JSExport public static String square(int row, int col) {
        JToggleButton cell = mines.grid[row][col];
        ImageIcon icon = cell.getIcon();
        return icon == null ? (cell.isSelected() ? "open" : "") : icon.path;
    }
    @JSExport public static int tick() {
        if (mines.timer != null) mines.timer.tick();
        return mines.timePassed;
    }
}

// Browser bindings for the subset of Swing/AWT used by the three projects.
// Native layout is supplied by the HTML host. The drawing calls go to Canvas.
class JPanel {
    int width, height;
    int getWidth(){return width;}
    int getHeight(){return height;}
    void setSize(int w,int h){width=w;height=h;}
    void add(Object o){}
    void add(Object o,Object pos){}
    void remove(Object o){}
    void setLayout(Object o){}
    void paintComponent(Graphics g){}
    void repaint(){}
    void revalidate(){}
}
class JFrame extends JPanel {
    static final int EXIT_ON_CLOSE=3;
    JFrame(){}
    JFrame(String title){}
    void setDefaultCloseOperation(int mode){}
    void setVisible(boolean state){}
    void addKeyListener(KeyListener key){}
}
interface KeyListener {}
interface MouseListener {}
interface ActionListener {}
interface AdjustmentListener { void adjustmentValueChanged(AdjustmentEvent event); }
class KeyEvent {
    int key;
    KeyEvent(int key){this.key=key;}
    int getKeyCode(){return key;}
}
class ActionEvent {
    Object source;
    ActionEvent(Object value){source=value;}
    Object getSource(){return source;}
}
class AdjustmentEvent extends ActionEvent { AdjustmentEvent(Object v){super(v);} }
class MouseEvent {
    static final int BUTTON1=1, BUTTON3=3;
    Object target;
    int button;
    MouseEvent(Object target,int button){this.target=target;this.button=button;}
    Object getComponent(){return target;}
    int getButton(){return button;}
}
class JScrollBar {
    static final int HORIZONTAL=0;
    int value;
    AdjustmentListener listener;
    JScrollBar(int direction,int value,int extent,int min,int max){this.value=value;}
    void addAdjustmentListener(AdjustmentListener l){listener=l;}
    int getValue(){return value;}
    void setValue(int v){
        if(v==value)return;
        value=v;
        if(listener!=null)listener.adjustmentValueChanged(new AdjustmentEvent(this));
    }
}
class JLabel {
    String text;
    JLabel(){}
    JLabel(String t){text=t;}
    void setText(String t){text=t;}
    void setFont(Font f){}
}
class JButton extends JLabel {
    ImageIcon icon;
    JButton(){}
    JButton(String t){super(t);}
    void addActionListener(ActionListener l){}
    void setIcon(ImageIcon img){icon=img;}
    ImageIcon getIcon(){return icon;}
    void setDisabledIcon(ImageIcon img){icon=img;}
    void setFocusable(boolean e){}
}
class JToggleButton extends JButton {
    boolean selected=false,enabled=true;
    int row,col,state;
    void setBorder(Object border){}
    void addMouseListener(MouseListener listener){}
    boolean isSelected(){return selected;}
    boolean isEnabled(){return enabled;}
    void setSelected(boolean s){selected=s;}
    void setEnabled(boolean s){enabled=s;}
    void putClientProperty(String k,int value){
        if(k.equals("row")) row=value;
        else if(k.equals("col")) col=value;
        else state=value;
    }
    Object getClientProperty(String k){
        return k.equals("row") ? row : k.equals("col") ? col : state;
    }
}
class JTextField extends JLabel {
    static final int CENTER=0;
    void setBackground(Color c){}
    void setForeground(Color c){}
    void setEditable(boolean b){}
    void setHorizontalAlignment(int a){}
}
class JMenuBar extends JPanel {}
class JMenuItem extends JButton { JMenuItem(String s){super(s);} }
class JMenu extends JLabel { JMenu(String s){super(s);} void add(Object m){} }
class BorderLayout {static final int NORTH=0,SOUTH=1,CENTER=2,WEST=3;}
class GridLayout {GridLayout(int x,int y){}}
class BorderFactory {static Object createBevelBorder(int b){return null;}}
class JOptionPane {
    static String message="";
    static void showMessageDialog(Object parent,String text){message=text;}
}
abstract class TimerTask {public abstract void run();}
class Timer {
    TimerTask task;
    void schedule(TimerTask task,int start,int interval){this.task=task;}
    void cancel(){task=null;}
    void tick(){if(task!=null)task.run();}
}
class Font {
    static final int PLAIN=0, TRUETYPE_FONT=1;
    Font(String name,int type,int size){}
    Font deriveFont(float size){return this;}
    static Font createFont(int type,File file) throws IOException,FontFormatException {return new Font("",0,0);}
}
class FontFormatException extends Exception {}
class GraphicsEnvironment {
    static GraphicsEnvironment getLocalGraphicsEnvironment(){return new GraphicsEnvironment();}
    void registerFont(Font f){}
}
class Image {
    static final int SCALE_SMOOTH=0;
    String path;
    Image(String path){this.path=path;}
    Image getScaledInstance(int x,int y,int scale){return this;}
}
class ImageIcon {
    String path;
    ImageIcon(String name){path=name.substring(name.lastIndexOf('/')+1);}
    ImageIcon(Image i){path=i.path;}
    Image getImage(){return new Image(path);}
}
class BufferedImage {
    static final int TYPE_INT_RGB=1;
    int[] pixels;
    int width,height;
    BufferedImage(int w,int h,int type){width=w;height=h;pixels=new int[w*h];}
    void setRGB(int x,int y,int rgb){pixels[y*width+x]=rgb;}
}
class Color {
    static final Color RED=new Color(0xff0000),BLACK=new Color(0),WHITE=new Color(0xffffff),
        GREEN=new Color(0xff00),MAGENTA=new Color(0xff00ff),GRAY=new Color(0x808080);
    int rgb;
    Color(int c){rgb=c;}
    private static int channel(float v) {return (int)(v*255f+.5f);}
    static int HSBtoRGB(float hue,float saturation,float brightness) {
        float sector=(hue-(float)Math.floor(hue))*6f;
        int i=(int)sector;
        float frac=sector-i;
        int v=channel(brightness), p=channel(brightness*(1f-saturation));
        int q=channel(brightness*(1f-saturation*frac)), t=channel(brightness*(1f-saturation*(1f-frac)));
        int r=i==0||i==5?v:i==1?q:i==4?t:p;
        int g=i==1||i==2?v:i==0?t:i==3?q:p;
        int b=i==3||i==4?v:i==2?t:i==5?q:p;
        return 0xff000000 | (r<<16) | (g<<8) | b;
    }
}
class BasicStroke {int w;BasicStroke(int width){w=width;}}
class Rectangle {int x,y,w,h;Rectangle(int a,int b,int c,int d){x=a;y=b;w=c;h=d;}}
class Polygon {int[] x,y;Polygon(int[] a,int[] b,int count){x=a;y=b;}}
class Graphics {
    @JSBody(params={"pixels","w","h"},script="self.portfolioDisplay.image(pixels,w,h);")
    static native void image(int[] pixels,int w,int h);
    @JSBody(params={"s","x","y"},script="self.portfolioDisplay.text(s,x,y);")
    native static void text(String s,int x,int y);
    void drawImage(BufferedImage img,int x,int y,Object observer){image(img.pixels,img.width,img.height);}
    void drawString(String s,int x,int y){text(s,x,y);}
}
class Graphics2D extends Graphics {
    int color=0,stroke=1;
    @JSBody(params={"x","y","w","h","c","s"},script="self.portfolioDisplay.rect(x,y,w,h,c,s);")
    static native void rect(int x,int y,int w,int h,int c,int s);
    @JSBody(params={"x","y","c","s"},script="self.portfolioDisplay.polygon(x,y,c,s);")
    static native void polygon(int[] x,int[] y,int c,int s);
    void setColor(Color c){color=c.rgb;}
    void setStroke(BasicStroke b){stroke=b.w;}
    void fillRect(int x,int y,int w,int h){rect(x,y,w,h,color,0);}
    void drawRect(int x,int y,int w,int h){rect(x,y,w,h,color,stroke);}
    void fill(Rectangle r){fillRect(r.x,r.y,r.w,r.h);}
    void draw(Rectangle r){drawRect(r.x,r.y,r.w,r.h);}
    void fillPolygon(Polygon p){polygon(p.x,p.y,color,0);}
    void drawPolygon(Polygon p){polygon(p.x,p.y,color,stroke);}
}
class IOException extends Exception {}
class File {String name;File(String name){this.name=name;} String getAbsolutePath(){return name;}}
class FileReader {FileReader(File f){}}
class BufferedReader {
    int line;
    BufferedReader(FileReader file){}
    String readLine() throws IOException {
        return line<Level.rows.length?Level.rows[line++]:null;
    }
}
class FileFilter {}
class FileNameExtensionFilter extends FileFilter {FileNameExtensionFilter(String text,String ext){}}
class JFileChooser {
    static final int APPROVE_OPTION=0;
    JFileChooser(String dir){}
    void setFileFilter(FileFilter f){}
    int showSaveDialog(Object parent){return APPROVE_OPTION;}
    File getSelectedFile(){return new File("JuliaSet.png");}
}
class ImageIO {
    @JSBody(script="self.portfolioDisplay.download();")
    static native void download();
    static void write(BufferedImage img,String type,File file){download();}
}
