import java.io.File;
import org.teavm.tooling.TeaVMTool;
import org.teavm.tooling.TeaVMTargetType;
import org.teavm.vm.TeaVMOptimizationLevel;
import org.teavm.backend.javascript.JSModuleType;

public class Compile {
    public static void main(String[] args) throws Exception {
        TeaVMTool compiler = new TeaVMTool();
        compiler.setMainClass("Runner");
        compiler.setTargetDirectory(new File(args[0]));
        compiler.setTargetFileName("games.js");
        compiler.setTargetType(TeaVMTargetType.JAVASCRIPT);
        compiler.setJsModuleType(JSModuleType.ES2015);
        compiler.setOptimizationLevel(TeaVMOptimizationLevel.ADVANCED);
        compiler.setObfuscated(true);
        compiler.setStrict(true);
        compiler.generate();
        for (var issue : compiler.getProblemProvider().getProblems()) {
            System.err.println(issue.getText() + " " + java.util.Arrays.toString(issue.getParams()));
        }
        if (!compiler.getProblemProvider().getSevereProblems().isEmpty()) System.exit(1);
    }
}
